export const formatDate = (date: Date): string => {
  if (!date) return ''; // Verifica se a data é válida
    const parsedDate = new Date(date); // Converte para um objeto Date
    const day = String(parsedDate.getDate()).padStart(2, '0'); // Obtém o dia com 2 dígitos
    const month = String(parsedDate.getMonth() + 1).padStart(2, '0'); // Obtém o mês com 2 dígitos
    const year = parsedDate.getFullYear(); // Obtém o ano
    return `${day}/${month}/${year}`; // Retorna no formato dd/MM/yyyy
  };
  