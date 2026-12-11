const { createInstrumenter } = require('istanbul-lib-instrument');

module.exports = function (source, sourceMap) {
    const instrumenter = createInstrumenter({
        esModules: true,
        produceSourceMap: true,
        compact: false,
        coverageVariable: '__coverage__'
    });

    const codigoInstrumentado = instrumenter.instrumentSync(
        source,
        this.resourcePath,
        sourceMap
    );

    this.callback(
        null,
        codigoInstrumentado,
        instrumenter.lastSourceMap()
    );
};