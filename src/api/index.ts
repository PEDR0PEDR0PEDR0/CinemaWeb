// src/api/index.ts

// Defina sua URL base (ajuste a porta se necessário)
const API_URL = 'http://localhost:3000';

// --- Funções Genéricas de CRUD ---

// Filmes
export const getFilmes = async () => {
    const response = await fetch(`${API_URL}/filmes`);
    return response.json();
};
export const createFilme = async (data: any) => {
    const response = await fetch(`${API_URL}/filmes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return response.json();
};
export const deleteFilme = async (id: string) => {
    const response = await fetch(`${API_URL}/filmes/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Falha ao excluir filme.');
};

// Salas
export const getSalas = async () => {
    const response = await fetch(`${API_URL}/salas`);
    return response.json();
};
export const createSala = async (data: any) => {
    const response = await fetch(`${API_URL}/salas`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return response.json();
};
export const deleteSala = async (id: string) => {
    const response = await fetch(`${API_URL}/salas/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Falha ao excluir sala.');
};


// Sessões
export const getSessoes = async () => {
    const response = await fetch(`${API_URL}/sessoes`);
    return response.json();
};
export const createSessao = async (data: any) => {
    const response = await fetch(`${API_URL}/sessoes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return response.json();
};

/**
 * Exclui uma sessão pelo seu ID (string).
 * NOVO: Implementação da exclusão de sessão.
 */
export const deleteSessao = async (id: string): Promise<void> => {
    const response = await fetch(`${API_URL}/sessoes/${id}`, {
        method: 'DELETE',
    });
    
    if (!response.ok) {
        throw new Error(`Erro ao excluir sessão: ${response.statusText}`);
    }
};

// Ingressos
export const createIngresso = async (data: any) => {
    const response = await fetch(`${API_URL}/ingressos`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return response.json();
};