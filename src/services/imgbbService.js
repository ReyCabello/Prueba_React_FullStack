
const API_KEY = import.meta.env.VITE_IMGBB_API_KEY;

export async function subirImagenImgBB(archivo) {
    if (!API_KEY) {
        throw new Error('No se encontró la API Key de ImgBB');
    }

    if (!archivo) {
        throw new Error('Debes seleccionar una imagen');
    }

    const formData = new FormData();
    formData.append('image', archivo);

    const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${API_KEY}`,
        {
            method: 'POST',
            body: formData
        }
    );

    const resultado = await response.json();

    if (!response.ok || !resultado.success) {
        throw new Error(
            resultado.error?.message || 'Error al subir la imagen a ImgBB'
        );
    }

    return resultado.data.display_url;
}
