import axios from 'axios';

const api = axios.create({
  // baseURL: `https://localhost:7210/api/`, // URL base da sua API
  baseURL: `https://alltec.ibasolutions.com.br/alltec/api/`, // URL base da sua API
  timeout: 10000, // Timeout opcional
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;