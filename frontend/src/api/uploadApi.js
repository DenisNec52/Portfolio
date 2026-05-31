/**
 * API/UPLOADAPI.JS — Upload immagini su Cloudinary tramite backend
 */
import api from './axiosInstance';

export const uploadApi = {
  /**
   * Carica un'immagine e ritorna { url, publicId, mimetype, size }.
   *
   * Differenza chiave rispetto agli altri endpoint:
   * - Content-Type DEVE essere multipart/form-data (gestito automaticamente
   *   da axios quando passi un FormData)
   * - axiosInstance ha 'application/json' come default, ma quando passi
   *   FormData axios sovrascrive il Content-Type al volo. Aggiungiamo
   *   esplicitamente headers undefined per forzare il default browser.
   *
   * @param {File} file - oggetto File dall'<input type="file">
   * @param {string} resourceType - 'projects' | 'skills' | 'profile' | 'blog'...
   * @param {Function} onProgress - callback opzionale (0-100) per progress bar
   */
  uploadImage: async (file, resourceType = 'misc', onProgress = null) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('resourceType', resourceType);

    const config = {
      headers: {
        // Importante: cancelliamo il default 'application/json' di axiosInstance
        // così axios mette automaticamente 'multipart/form-data; boundary=...'
        'Content-Type': 'multipart/form-data',
      },
    };

    // Progress bar callback
    if (onProgress) {
      config.onUploadProgress = (event) => {
        if (event.total) {
          const percent = Math.round((event.loaded * 100) / event.total);
          onProgress(percent);
        }
      };
    }

    const { data } = await api.post('/upload/image', formData, config);
    return data.data;   // { url, publicId, mimetype, size }
  },

  /**
   * Cancella un'immagine da Cloudinary.
   * Il publicId va URI-encoded perché contiene "/".
   */
  deleteImage: async (publicId) => {
    const encoded = encodeURIComponent(publicId);
    const { data } = await api.delete(`/upload/image/${encoded}`);
    return data;
  },
};

export default uploadApi;
