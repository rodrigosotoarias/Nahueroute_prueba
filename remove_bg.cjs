const Jimp = require('jimp');

async function removeBackground() {
    try {
        const image = await Jimp.read('public/pudu.png');
        const width = image.bitmap.width;
        const height = image.bitmap.height;

        // Tolerancia para considerar algo "casi blanco"
        const isWhite = (r, g, b) => r >= 238 && g >= 238 && b >= 238;

        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                const hexColor = image.getPixelColor(x, y);
                const rgb = Jimp.intToRGBA(hexColor);

                if (isWhite(rgb.r, rgb.g, rgb.b)) {
                    // Si el pixel es blanco, establece la opacidad (alpha) a 0.
                    image.setPixelColor(Jimp.rgbaToInt(rgb.r, rgb.g, rgb.b, 0), x, y);
                }
            }
        }

        // Guarda la imagen procesada
        await image.writeAsync('public/pudu_transparent.png');
        console.log('Fondo blanco eliminado con éxito. Guardado como pudu_transparent.png');
    } catch (error) {
        console.error('Error procesando la imagen:', error);
    }
}

removeBackground();
