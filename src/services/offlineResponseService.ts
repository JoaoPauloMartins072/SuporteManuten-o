// Serviço para gerenciar respostas offline
class OfflineResponseService {
  private static instance: OfflineResponseService;
  private responses: Map<number, any[]> = new Map();

  static getInstance(): OfflineResponseService {
    if (!OfflineResponseService.instance) {
      OfflineResponseService.instance = new OfflineResponseService();
    }
    return OfflineResponseService.instance;
  }

  // Salvar respostas offline
  async saveResponses(orderServiceId: number, responses: any[]): Promise<void> {
    try {
      this.responses.set(orderServiceId, responses);
      console.log('📱 [OfflineResponseService] Respostas salvas offline:', responses.length);
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao salvar respostas:', error);
      throw error;
    }
  }

  // Salvar uma única resposta offline (para compatibilidade)
  async saveResponse(response: any): Promise<void> {
    try {
      const orderServiceId = response.orderServiceId;
      const existingResponses = this.responses.get(orderServiceId) || [];
      existingResponses.push(response);
      this.responses.set(orderServiceId, existingResponses);
      console.log('📱 [OfflineResponseService] Resposta salva offline:', response);
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao salvar resposta:', error);
      throw error;
    }
  }

  // Obter respostas offline
  async getResponses(orderServiceId: number): Promise<any[] | null> {
    try {
      const responses = this.responses.get(orderServiceId);
      return responses || null;
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao obter respostas:', error);
      return null;
    }
  }

  // Limpar respostas offline
  async clearResponses(orderServiceId: number): Promise<void> {
    try {
      this.responses.delete(orderServiceId);
      console.log('🗑️ [OfflineResponseService] Respostas limpas para OS:', orderServiceId);
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao limpar respostas:', error);
      throw error;
    }
  }
}

export default OfflineResponseService.getInstance();