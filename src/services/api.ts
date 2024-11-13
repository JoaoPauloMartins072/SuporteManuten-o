import axios from 'axios';

const api = axios.create({
  baseURL: `https://localhost:7210/api/`, // URL base da sua API
  //baseURL: `https://b897-2001-bb6-722c-b900-4073-ffcc-4ee9-7eeb.ngrok-free.app/api/`,
  //baseURL: `https://alltec.ibasolutions.com.br/alltec/api/`,
  timeout: 30000, // Timeout opcional
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
