const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const {
    createInstrumenter
} = require('istanbul-lib-instrument');

const {
    createCoverageMap
} = require('istanbul-lib-coverage');

const libReport = require('istanbul-lib-report');
const reports = require('istanbul-reports');

const raiz = path.resolve(__dirname, '..');
const carpetaSrc = path.join(raiz, 'src');
const carpetaCoverage = path.join(raiz, 'coverage');

function normalizarRuta(ruta) {
    return path.resolve(ruta).replace(/\\/g, '/');
}

function obtenerArchivos(carpeta) {
    const archivos = [];

    for (const elemento of fs.readdirSync(carpeta, {
        withFileTypes: true
    })) {
        const ruta = path.join(carpeta, elemento.name);

        if (elemento.isDirectory()) {
            if (elemento.name !== 'test') {
                archivos.push(...obtenerArchivos(ruta));
            }
        } else if (/\.(js|jsx)$/.test(elemento.name)) {
            archivos.push(ruta);
        }
    }

    return archivos;
}

const rutaCobertura = path.join(
    carpetaCoverage,
    'coverage-final.json'
);

if (!fs.existsSync(rutaCobertura)) {
    throw new Error(
        'No existe coverage-final.json. Ejecuta primero las pruebas.'
    );
}

const coberturaOriginal = JSON.parse(
    fs.readFileSync(rutaCobertura, 'utf8')
);

const mapaCobertura = createCoverageMap(coberturaOriginal);

const archivosMedidos = new Set(
    mapaCobertura.files().map(normalizarRuta)
);

const archivosFuente = obtenerArchivos(carpetaSrc);

let incorporados = 0;

for (const archivo of archivosFuente) {
    const ruta = normalizarRuta(archivo);

    if (archivosMedidos.has(ruta)) {
        continue;
    }

    const codigo = fs.readFileSync(archivo, 'utf8');

    const transformado = babel.transformSync(codigo, {
        filename: archivo,
        sourceMaps: true,
        presets: [
            [
                '@babel/preset-env',
                { modules: false }
            ],
            [
                '@babel/preset-react',
                { runtime: 'automatic' }
            ]
        ]
    });

    const instrumenter = createInstrumenter({
        esModules: true,
        produceSourceMap: true,
        compact: false,
        coverageVariable: '__coverage__'
    });

    instrumenter.instrumentSync(
        transformado.code,
        ruta,
        transformado.map
    );

    const coberturaInicial =
        instrumenter.lastFileCoverage();

    mapaCobertura.addFileCoverage(coberturaInicial);

    incorporados++;

    console.log(
        'Incorporado sin ejecución: ' +
        path.relative(raiz, archivo)
    );
}

const contexto = libReport.createContext({
    dir: carpetaCoverage,
    coverageMap: mapaCobertura
});

reports.create('html', {
    subdir: 'html-completo'
}).execute(contexto);

reports.create('json-summary', {
    file: 'coverage-summary-completo.json'
}).execute(contexto);

reports.create('json', {
    file: 'coverage-final-completo.json'
}).execute(contexto);

reports.create('lcovonly', {
    file: 'lcov-completo.info'
}).execute(contexto);

console.log('\n==========================================');
console.log(' COBERTURA COMPLETA DEL FRONTEND');
console.log('==========================================');

console.log('Archivos fuente: ' + archivosFuente.length);
console.log('Archivos medidos inicialmente: ' + archivosMedidos.size);
console.log('Archivos incorporados: ' + incorporados);
console.log('Total de archivos incluidos: ' + mapaCobertura.files().length);

reports.create('text-summary').execute(contexto);