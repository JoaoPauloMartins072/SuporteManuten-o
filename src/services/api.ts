import axios from 'axios';

const api = axios.create({
  baseURL: `https://localhost:7210/api/`, // URL base da sua API
  timeout: 30000, // Timeout opcional
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
