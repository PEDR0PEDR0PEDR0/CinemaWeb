// src/types/index.ts (MODIFICADO)

import { z } from 'zod';

// --- ENUMS E CONSTANTES GLOBAIS ---
export const GeneroMap = {
  ACAO: 'Ação',
  COMEDIA: 'Comédia',
  DRAMA: 'Drama',
  FICCAO: 'Ficção Científica',
  TERROR: 'Terror',
  ROMANCE: 'Romance',
  ANIMACAO: 'Animação',
  DOCUMENTARIO: 'Documentário',
} as const;
export type GeneroType = (typeof GeneroMap)[keyof typeof GeneroMap];
const GeneroValues = Object.values(GeneroMap) as [GeneroType, ...GeneroType[]];

export const VALOR_INGRESSO_INTEIRA = 30.00;
export const VALOR_INGRESSO_MEIA = 15.00;

const isFutureDate = (dateString: string) => {
  const now = new Date();
  const date = new Date(dateString);
  return date.getTime() > now.getTime() - (60 * 1000); 
};


// ---------------------------------------------
// I. FILME
// ---------------------------------------------
export const FilmeSchema = z.object({
  titulo: z.string().min(1, "O título do filme é obrigatório."),
  sinopse: z.string().min(10, "A sinopse deve ter no mínimo 10 caracteres."),
  
  // Mantido como number (duração é quantidade)
  duracao: z.coerce.number({
    error: "A duração deve ser um número inteiro.",
  }).int("A duração deve ser um número inteiro.").positive("A duração deve ser um valor positivo (maior que 0).").default(0),

  classificacao: z.string().min(1, "A classificação é obrigatória."),
  elenco: z.string().default(''), 
  genero: z.enum(GeneroValues, { error: 'O gênero é obrigatório.' }), 
  
  dataInicioExibicao: z.string().min(1, "Data de início é obrigatória."),
  dataFinalExibicao: z.string().min(1, "Data final é obrigatória."),
});

export type FilmePayload = z.infer<typeof FilmeSchema>;
export type Filme = FilmePayload & { id?: string }; // ALTERADO: id agora é string


// ---------------------------------------------
// II. SALA
// ---------------------------------------------
export const SalaSchema = z.object({
  // Mantido como number (número/capacidade é quantidade)
  numero: z.coerce.number({
    error: "O número da sala deve ser um número inteiro."
  }).int("O número da sala deve ser um número inteiro.").positive("O número deve ser positivo.").default(0),
  
  // Mantido como number (capacidade é quantidade)
  capacidade: z.coerce.number({
    error: "A capacidade deve ser um número inteiro."
  }).int("A capacidade deve ser um número inteiro.").positive("A capacidade deve ser um valor positivo.").default(0),
});

export type SalaPayload = z.infer<typeof SalaSchema>;
export type Sala = SalaPayload & { id?: string }; // ALTERADO: id agora é string


// ---------------------------------------------
// III. SESSÃO
// ---------------------------------------------
export const SessaoSchema = z.object({
  // ALTERADO: IDs de relacionamento agora são string
  filmeId: z.string().min(1, { message: "Selecione um filme." }),
  salaId: z.string().min(1, { message: "Selecione uma sala." }),
  
  horarioExibicao: z.string()
    .min(1, "O horário de exibição é obrigatório.")
    .refine(isFutureDate, { message: "A sessão não pode ser agendada para o passado." }), 
});

export type SessaoFormInput = z.infer<typeof SessaoSchema>; 

export type SessaoPayload = {
    filmeId: string; // ALTERADO: Payload de ID agora é string
    salaId: string; // ALTERADO: Payload de ID agora é string
    horarioExibicao: string; // ISO string
};

// Sessão vinda da API: Todos os IDs são strings
export type Sessao = Omit<SessaoPayload, 'filmeId' | 'salaId'> & { 
    id?: string; 
    filmeId: string; 
    salaId: string 
};

export type SessaoDetalhada = Sessao & {
  nomeFilme: string;
  numeroSala: number;
  // CORREÇÃO: Adicionando capacidadeSala para resolver o erro de tipagem.
  capacidadeSala: number; 
};


// ---------------------------------------------
// IV. INGRESSO
// ---------------------------------------------
export const IngressoSchema = z.object({
  sessaoId: z.string().min(1, { message: "Sessão ID inválido." }), // ALTERADO: ID de relacionamento agora é string
  // Mantido como number (quantidade é quantidade)
  quantidade: z.coerce.number({ error: "Quantidade inválida." }).int("Quantidade inválida.").min(1, "A quantidade deve ser de no mínimo 1 ingresso."),
  
  tipo: z.enum(['inteira', 'meia'] as const, { error: "Selecione o tipo de ingresso." }), 
  
  valor: z.number().positive("O valor deve ser positivo.").optional(),
});

export type IngressoPayload = z.infer<typeof IngressoSchema>;
export type Ingresso = IngressoPayload & { id?: string }; // ALTERADO: id agora é string


// ---------------------------------------------
// V. LANCHE COMBO & PEDIDO
// ---------------------------------------------
export type LancheCombo = {
    id: string; // ALTERADO: id agora é string
    nome: string;
    descricao: string;
    valorUnitario: number;
    qtUnidade: number; 
    subtotal: number;
};

export type Pedido = {
    id: string; // ALTERADO: id agora é string
    qtInteira: number;
    qtMeia: number;
    ingressos: Ingresso[]; 
    lanches: LancheCombo[]; 
    valorTotal: number;
};