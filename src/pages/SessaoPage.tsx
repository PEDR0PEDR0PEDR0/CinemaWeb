// src/pages/SessaoPage.tsx

import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Filme, Sala, SessaoPayload, SessaoDetalhada, IngressoPayload, Sessao } from '../types'; 
import { SessaoSchema, VALOR_INGRESSO_INTEIRA, VALOR_INGRESSO_MEIA } from '../types';
import { getFilmes, getSalas, getSessoes, createSessao, createIngresso, deleteSessao } from '../api'; 


// ---------------------------------------------------
// Constantes e Tipagem para Venda (Lanche + Cadeiras)
// ---------------------------------------------------

// Define as opções de lanche e seus valores
const LANCHE_OPCOES = {
  PIPOCA_GRANDE: { nome: 'Pipoca Grande', valor: 25.00 },
  REFRIGERANTE: { nome: 'Refrigerante 500ml', valor: 10.00 },
  CHOCOLATE: { nome: 'Chocolate', valor: 8.00 },
};

// Tipagem estendida para o formulário do modal
interface VendaLancheForm {
  sessaoId: string;
  tipo: 'inteira' | 'meia';
  valor: number | undefined; 
  
  cadeirasSelecionadas: string[]; 

  // Campos de lanche
  quantidadePipoca: number;
  quantidadeRefri: number;
  quantidadeChocolate: number;
}

// SIMULAÇÃO: Cadeiras que já estariam vendidas (na vida real, viria do backend)
const CADEIRAS_OCUPADAS_SIMULACAO = ['A5', 'B1', 'B2', 'C10', 'D1', 'D2', 'D3', 'D4']; 


// ---------------------------------------------------
// Componente: Modal de Venda de Ingresso (e Lanche)
// ---------------------------------------------------
const VendaIngressoModal: React.FC<{ 
  sessao: SessaoDetalhada | null;
  onClose: () => void;
  onVendaSucesso: () => void; 
}> = ({ sessao, onClose, onVendaSucesso }) => {
  if (!sessao) return null;

  // --- Lógica de Geração de Cadeiras ---
  const capacidadeSala = sessao.capacidadeSala || 0; 
  const NUMERO_CADEIRAS_POR_FILA = 10; 
  const numRows = Math.ceil(capacidadeSala / NUMERO_CADEIRAS_POR_FILA);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const generateSeats = (capacity: number): string[] => {
     const seats: string[] = [];
     let count = 0;
     for (let i = 0; i < numRows && count < capacity; i++) {
         const rowLetter = alphabet[i];
         for (let j = 1; j <= NUMERO_CADEIRAS_POR_FILA && count < capacity; j++) {
             seats.push(`${rowLetter}${j}`);
             count++;
         }
     }
     return seats;
  };
  
  const allSeats = useMemo(() => generateSeats(capacidadeSala), [capacidadeSala]);
  // ------------------------------------


  // FORM CORRIGIDO — sem resolver e com valores default válidos
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors }
  } = useForm<VendaLancheForm>({
    defaultValues: {
      sessaoId: sessao.id as string,
      tipo: 'inteira',
      valor: 0,
      cadeirasSelecionadas: [],
      quantidadePipoca: 0,
      quantidadeRefri: 0,
      quantidadeChocolate: 0,
    }
  });

  // Debug opcional — mostra no console se algo impede o submit
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.warn("[FORM ERROS] VendaIngressoModal:", errors);
    }
  }, [errors]);

  // Campos de Ingresso
  const tipo = watch('tipo');
  const cadeirasSelecionadas = watch('cadeirasSelecionadas');
  const quantidadeIngresso = cadeirasSelecionadas.length; 

  // Campos de Lanche (A conversão para Number é segura, mesmo que o register retorne string)
  const qtdPipoca = Number(watch('quantidadePipoca')) || 0;
  const qtdRefri = Number(watch('quantidadeRefri')) || 0;
  const qtdChocolate = Number(watch('quantidadeChocolate')) || 0;

  // Cálculo do valor TOTAL (Ingresso + Lanche)
  const valorTotal = useMemo(() => {
    // 1. Cálculo do valor do Ingresso
    let precoUnitarioIngresso = 0;
    if (tipo === 'inteira') {
      precoUnitarioIngresso = VALOR_INGRESSO_INTEIRA;
    } else if (tipo === 'meia') {
      precoUnitarioIngresso = VALOR_INGRESSO_MEIA;
    }
    const valorIngresso = quantidadeIngresso * precoUnitarioIngresso;

    // 2. Cálculo do valor do Lanche
    const valorLanches = 
      (qtdPipoca * LANCHE_OPCOES.PIPOCA_GRANDE.valor) +
      (qtdRefri * LANCHE_OPCOES.REFRIGERANTE.valor) +
      (qtdChocolate * LANCHE_OPCOES.CHOCOLATE.valor);
    
    // 3. Valor Total
    return valorIngresso + valorLanches;
  }, [quantidadeIngresso, tipo, qtdPipoca, qtdRefri, qtdChocolate]);


  const handleSeatClick = (seatId: string) => {
    const isOccupied = CADEIRAS_OCUPADAS_SIMULACAO.includes(seatId);
    if (isOccupied) return;

    const currentSelection = watch('cadeirasSelecionadas');
    const isSelected = currentSelection.includes(seatId);

    if (isSelected) {
        // Deseleciona
        setValue('cadeirasSelecionadas', currentSelection.filter(id => id !== seatId), { shouldDirty: true });
    } else {
        // Seleciona
        setValue('cadeirasSelecionadas', [...currentSelection, seatId], { shouldDirty: true });
    }
  };

  const onSubmit: SubmitHandler<VendaLancheForm> = async (data) => { 
    if (quantidadeIngresso <= 0) {
        alert("Nenhuma cadeira selecionada para a compra de ingresso.");
        return;
    }

    try {
      // Constrói o payload de ingresso (o backend só espera os campos definidos no IngressoPayload)
      const payload: IngressoPayload = {
        sessaoId: sessao.id as string, 
        quantidade: quantidadeIngresso,
        tipo: data.tipo,
        valor: valorTotal,
      };
      
      await createIngresso(payload); // 🎯 CHAMADA DA API
      alert(`Venda registrada com sucesso! Total: R$ ${valorTotal.toFixed(2)} (${quantidadeIngresso} Ingressos).`);
      
      reset();
      onClose(); 
      onVendaSucesso(); 
    } catch (error) {
      alert("Erro ao registrar a venda. Verifique o console.");
      console.error(error);
    }
  };

  // Componente de Lanche Input (com botões +/-, já estava correto)
  const LancheInput: React.FC<{ 
    name: keyof VendaLancheForm, 
    label: string, 
    price: number,
    currentValue: number,
    setValue: (name: keyof VendaLancheForm, value: number, options?: any) => void
  }> = ({ name, label, price, currentValue, setValue }) => {
    
    const handleIncrement = () => {
      setValue(name, currentValue + 1, {
        shouldValidate: true,
        shouldDirty: true,
      });
    };

    const handleDecrement = () => {
      if (currentValue > 0) {
        setValue(name, currentValue - 1, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    };

    return (
      <div className="d-flex justify-content-between align-items-center mb-2">
        <label className="form-label mb-0">
          {label} (R$ {price.toFixed(2)})
        </label>

        <div className="input-group input-group-sm" style={{ width: "120px" }}>
          
          <button
            className="btn btn-outline-secondary"
            type="button"
            onMouseDown={(e) => e.preventDefault()} 
            onClick={(e) => {
              e.preventDefault();
              handleDecrement();
            }}
            disabled={currentValue === 0}
          >
            <i className="bi bi-dash"></i>
          </button>

          <input
            type="text"
            className="form-control text-center"
            value={currentValue}
            readOnly
          />

          <button
            className="btn btn-outline-secondary"
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.preventDefault();
              handleIncrement();
            }}
          >
            <i className="bi bi-plus"></i>
          </button>
        </div>
      </div>
    );
  };

  const SeatGrid = () => (
    <div className="text-center p-3 border rounded bg-light">
        <div className="screen-indicator mb-3 p-2 bg-dark text-white rounded">TELA</div>
        <div className="seat-grid d-inline-block">
            {allSeats.map((seatId, index) => {
                const isOccupied = CADEIRAS_OCUPADAS_SIMULACAO.includes(seatId);
                const isSelected = cadeirasSelecionadas.includes(seatId);
                
                let seatClass = 'btn-secondary'; 
                if (isOccupied) {
                    seatClass = 'btn-dark disabled'; 
                } else if (isSelected) {
                    seatClass = 'btn-success'; 
                }

                const breakRow = (index + 1) % NUMERO_CADEIRAS_POR_FILA === 0;

                return (
                    <span key={seatId} className="d-inline-block m-1">
                        <button
                            type="button"
                            className={`btn btn-sm ${seatClass}`}
                            disabled={isOccupied}
                            onClick={() => handleSeatClick(seatId)}
                            title={seatId}
                            style={{ width: '40px', padding: '0.2rem' }}
                        >
                            {seatId}
                        </button>
                        {breakRow && <br />}
                    </span>
                );
            })}
        </div>
        <div className="mt-3 small text-muted">
            <span className="me-3"><i className="bi bi-square-fill text-success"></i> Selecionado</span>
            <span className="me-3"><i className="bi bi-square-fill text-secondary"></i> Livre</span>
            <span className="me-3"><i className="bi bi-square-fill text-dark"></i> Ocupado</span>
        </div>
    </div>
  );

  const valorIngressoAtual = useMemo(() => {
    let precoUnitario = 0;
    if (tipo === 'inteira') {
      precoUnitario = VALOR_INGRESSO_INTEIRA;
    } else if (tipo === 'meia') {
      precoUnitario = VALOR_INGRESSO_MEIA;
    }
    return quantidadeIngresso * precoUnitario;
  }, [quantidadeIngresso, tipo]);
  
  const valorLancheAtual = valorTotal - valorIngressoAtual;


  return (
    <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="modal-header">
              <h5 className="modal-title">Vender Ingresso e Lanche</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              <p><strong>Filme:</strong> {sessao.nomeFilme}</p>
              <p><strong>Sala:</strong> {sessao.numeroSala} (Capacidade: {sessao.capacidadeSala}) | <strong>Horário:</strong> {new Date(sessao.horarioExibicao).toLocaleString('pt-BR')}</p>
              
              {/* Seção de Ingresso e Cadeiras */}
              <h6 className="mt-3 text-primary">1. Seleção de Cadeiras</h6>
              <hr className="my-2"/>
              <SeatGrid />
              <div className="alert alert-info mt-3 p-2 small">
                Cadeiras Selecionadas: <strong>{cadeirasSelecionadas.length > 0 ? cadeirasSelecionadas.join(', ') : 'Nenhuma'}</strong>
              </div>

              <div className="mb-3">
                <label className="form-label">Tipo de Ingresso</label>
                <div>
                  <div className="form-check form-check-inline">
                    <input className="form-check-input" type="radio" id="tipoInteira" value="inteira" {...register("tipo")} />
                    <label className="form-check-label" htmlFor="tipoInteira">Inteira (R$ {VALOR_INGRESSO_INTEIRA.toFixed(2)})</label>
                  </div>
                  <div className="form-check form-check-inline">
                    <input className="form-check-input" type="radio" id="tipoMeia" value="meia" {...register("tipo")} />
                    <label className="form-check-label" htmlFor="tipoMeia">Meia (R$ {VALOR_INGRESSO_MEIA.toFixed(2)})</label>
                  </div>
                </div>
                {errors.tipo && <div className="text-danger small">{errors.tipo.message}</div>}
              </div>


              {/* Seção de Lanche */}
              <h6 className="mt-4 text-primary">2. Compra de Lanches (Opcional)</h6>
              <hr className="my-2"/>
              <LancheInput 
                name="quantidadePipoca" 
                label={LANCHE_OPCOES.PIPOCA_GRANDE.nome} 
                price={LANCHE_OPCOES.PIPOCA_GRANDE.valor} 
                currentValue={qtdPipoca}
                setValue={setValue}
              />
              <LancheInput 
                name="quantidadeRefri" 
                label={LANCHE_OPCOES.REFRIGERANTE.nome} 
                price={LANCHE_OPCOES.REFRIGERANTE.valor} 
                currentValue={qtdRefri}
                setValue={setValue}
              />
              <LancheInput 
                name="quantidadeChocolate" 
                label={LANCHE_OPCOES.CHOCOLATE.nome} 
                price={LANCHE_OPCOES.CHOCOLATE.valor} 
                currentValue={qtdChocolate}
                setValue={setValue}
              />


              {/* Totalização */}
              <div className="mt-4 p-3 bg-light rounded">
                <p className="mb-1">Ingressos ({quantidadeIngresso}): <strong className="float-end">R$ {valorIngressoAtual.toFixed(2)}</strong></p>
                <p className="mb-2">Lanches: <strong className="float-end">R$ {valorLancheAtual.toFixed(2)}</strong></p>
                <hr className="my-1"/>
                <h4 className="mb-0">Total a Pagar: <strong className="float-end text-success">R$ {valorTotal.toFixed(2)}</strong></h4>
              </div>

            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
              <button 
                type="submit" 
                className="btn btn-success" 
                // 🎯 CORREÇÃO 1: Desabilita se não houver ingressos
                disabled={quantidadeIngresso === 0}
              >
                <i className="bi bi-cash me-2"></i>Finalizar Venda ({quantidadeIngresso} Ingressos)
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};


// ---------------------------------------------------
// Componente Principal: SessaoPage 
// ---------------------------------------------------
const SessaoPage = () => {
  const [filmes, setFilmes] = useState<Filme[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [sessoesDetalhes, setSessoesDetalhes] = useState<SessaoDetalhada[]>([]);
  const [loading, setLoading] = useState(true);
  const [sessaoSelecionada, setSessaoSelecionada] = useState<SessaoDetalhada | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<SessaoPayload>({
    resolver: zodResolver(SessaoSchema) as any, 
    defaultValues: { filmeId: "", salaId: "", horarioExibicao: new Date().toISOString().substring(0, 16) }
  });

  const loadDependenciesAndSessions = async () => {
    try {
      const [filmesData, salasData, sessoesData] = await Promise.all([
        getFilmes(),
        getSalas(),
        getSessoes(),
      ]);

      setFilmes(filmesData);
      setSalas(salasData);
      
      const sessoesCruzadas = sessoesData.map((sessao: Sessao) => { 
        // Usa === (igualdade estrita) para tipagem correta
        const filmeRel = filmesData.find((f: Filme) => f.id === sessao.filmeId); 
        const salaRel = salasData.find((s: Sala) => s.id === sessao.salaId); 
        
        return {
          ...sessao,
          nomeFilme: filmeRel ? filmeRel.titulo : 'Filme Não Encontrado',
          numeroSala: salaRel ? salaRel.numero : 0, 
          capacidadeSala: salaRel ? salaRel.capacidade : 0, 
        };
      });

      setSessoesDetalhes(sessoesCruzadas.sort((a: SessaoDetalhada, b: SessaoDetalhada) => 
        new Date(a.horarioExibicao).getTime() - new Date(b.horarioExibicao).getTime()
      ));

    } catch (error) {
      alert("Erro ao carregar dados. Verifique se o json-server está rodando (npm run server).");
      console.error(error); 
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: SubmitHandler<SessaoPayload> = async (data) => {
    try {
      await createSessao(data); 
      alert('Sessão agendada com sucesso!');
      reset();
      loadDependenciesAndSessions();
    } catch (error) {
      alert("Erro ao agendar sessão.");
      console.error(error); 
    }
  };

  const handleExcluirSessao = async (id: string, nomeFilme: string, numeroSala: number) => {
    if (window.confirm(`Tem certeza que deseja excluir a sessão do filme: ${nomeFilme} na Sala ${numeroSala}?`)) {
        try {
            await deleteSessao(id); 
            alert('Sessão excluída com sucesso!');
            loadDependenciesAndSessions(); 
        } catch (error) {
            alert("Erro ao excluir sessão. A exclusão pode falhar se houver ingressos associados.");
            console.error(error);
        }
    }
  };

  useEffect(() => { loadDependenciesAndSessions(); }, []);

  if (loading) return <p className="text-center mt-5">Carregando dados...</p>;

  return (
    <div>
      <h2 className="mb-4"><i className="bi bi-calendar-check me-2"></i>Módulo de Sessões</h2>
      <div className="card mb-4">
        <div className="card-header">
          Agendamento de Sessão
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} className="row g-3">
            
            <div className="col-md-6">
              <label htmlFor="filmeId" className="form-label">Filme</label>
              <select 
                id="filmeId" 
                className={`form-select ${errors.filmeId ? 'is-invalid' : ''}`} 
                {...register("filmeId")}
              >
                <option value="" disabled>Selecione o Filme...</option>
                {filmes.map(filme => (
                  <option key={filme.id} value={filme.id}>{filme.titulo}</option>
                ))}
              </select>
              {errors.filmeId && <div className="invalid-feedback">{errors.filmeId.message}</div>}
            </div>
            
            <div className="col-md-6">
              <label htmlFor="salaId" className="form-label">Sala</label>
              <select 
                id="salaId" 
                className={`form-select ${errors.salaId ? 'is-invalid' : ''}`} 
                {...register("salaId")}
              >
                <option value="" disabled>Selecione a Sala...</option>
                {salas.map(sala => (
                  <option key={sala.id} value={sala.id}>Sala {sala.numero} (Capacidade: {sala.capacidade})</option>
                ))}
              </select>
              {errors.salaId && <div className="invalid-feedback">{errors.salaId.message}</div>}
            </div>

            <div className="col-md-6">
              <label htmlFor="horarioExibicao" className="form-label">Data e Horário</label>
              <input type="datetime-local" id="horarioExibicao" className={`form-control ${errors.horarioExibicao ? 'is-invalid' : ''}`} {...register("horarioExibicao")} />
              {errors.horarioExibicao && <div className="invalid-feedback">{errors.horarioExibicao.message}</div>}
            </div>

            <div className="col-12">
              <button className="btn btn-primary" type="submit">
                <i className="bi bi-calendar-plus me-2"></i>Agendar Sessão
              </button>
            </div>
          </form>
        </div>
      </div>
      
      <h3>Visualização de Sessões Agendadas</h3>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>ID</th>
            <th>Filme</th>
            <th>Sala</th>
            <th>Horário</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {sessoesDetalhes.map((sessao) => (
            <tr key={sessao.id}>
              <td>{sessao.id}</td>
              <td>{sessao.nomeFilme}</td>
              <td>Sala {sessao.numeroSala}</td>
              <td>{new Date(sessao.horarioExibicao).toLocaleString('pt-BR')}</td>
              <td>
                <button 
                  className="btn btn-warning btn-sm"
                  title="Vender Ingresso"
                  onClick={() => setSessaoSelecionada(sessao)} 
                >
                  <i className="bi bi-ticket-fill me-1"></i>Vender Ingresso
                </button>
                <button
                    className="btn btn-danger btn-sm ms-2"
                    type="button" 
                    title="Excluir Sessão"
                    onClick={() => handleExcluirSessao(sessao.id!, sessao.nomeFilme, sessao.numeroSala)} 
                >
                    <i className="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
        
      </table>

      <VendaIngressoModal 
        // 🎯 CORREÇÃO 2: A chave garante que o modal reinicie o formulário e resolva o erro de 'nada acontece' no submit.
        key={sessaoSelecionada?.id} 
        sessao={sessaoSelecionada} 
        onClose={() => setSessaoSelecionada(null)} 
        onVendaSucesso={loadDependenciesAndSessions}
      />
    </div>
  );
};

export default SessaoPage;
