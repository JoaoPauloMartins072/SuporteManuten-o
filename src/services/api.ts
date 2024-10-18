import axios from 'axios';

const api = axios.create({
  //baseURL: `https://localhost:7210/api/`, // URL base da sua API
  //baseURL: `https://e42a-2001-bb6-7255-e601-e019-3d15-efd1-c7ed.ngrok-free.app/api/`, // URL base da sua API
  baseURL: `https://alltec.ibasolutions.com.br/alltec/api/`,
  timeout: 10000, // Timeout opcional
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;