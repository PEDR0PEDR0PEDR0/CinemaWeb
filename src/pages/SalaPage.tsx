// src/pages/SalaPage.tsx

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Sala, SalaPayload } from '../types';
import { SalaSchema } from '../types';
import { getSalas, createSala, deleteSala } from '../api';

const SalaPage = () => {
  const [salas, setSalas] = useState<Sala[]>([]);
  const [loading, setLoading] = useState(true);

  // Default values para garantir que numero e capacidade comecem como number (long)
  const defaultValues: SalaPayload = { numero: 0, capacidade: 0 };

  const { register, handleSubmit, reset, formState: { errors } } = useForm<SalaPayload>({
    // Corrigido conflito de tipagem RHF/Zod
    resolver: zodResolver(SalaSchema) as any,
    defaultValues: defaultValues,
  });

  useEffect(() => {
    fetchSalas();
  }, []);

  const fetchSalas = async () => {
    try {
      const data = await getSalas();
      setSalas(data);
    } catch (error) {
      console.error("Erro ao buscar salas:", error);
      alert("Erro ao buscar salas. Verifique o console ou se o json-server está rodando.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: SalaPayload) => {
    try {
      await createSala(data);
      alert('Sala cadastrada com sucesso!');
      reset(defaultValues);
      fetchSalas();
    } catch (error) {
      console.error("Erro ao cadastrar sala:", error);
      alert("Erro ao cadastrar sala. Verifique o console.");
    }
  };

  // ID agora é esperado como string
  const handleExcluir = async (id: string, numero: number) => {
    if (window.confirm(`Tem certeza que deseja excluir a Sala: ${numero}?`)) {
      try {
        await deleteSala(id);
        alert('Sala excluída com sucesso!');
        fetchSalas();
      } catch (error) {
        alert("Erro ao excluir sala.");
        console.error(error);
      }
    }
  };

  if (loading) return <p className="text-center mt-5">Carregando salas...</p>;

  return (
    <div>
      <h2 className="mb-4"><i className="bi bi-door-open me-2"></i>Módulo de Salas</h2>
      <div className="card mb-4">
        <div className="card-header">
          Cadastro de Nova Sala
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} className="row g-3">
            
            {/* NÚMERO DA SALA - Usa valueAsNumber: true */}
            <div className="col-md-6">
              <label htmlFor="numero" className="form-label">Número da Sala</label>
              <input 
                type="number" 
                id="numero" 
                className={`form-control ${errors.numero ? 'is-invalid' : ''}`} 
                {...register("numero", { valueAsNumber: true })} 
              />
              {errors.numero && <div className="invalid-feedback">{errors.numero.message}</div>}
            </div>
            
            {/* CAPACIDADE MÁXIMA - Usa valueAsNumber: true */}
            <div className="col-md-6">
              <label htmlFor="capacidade" className="form-label">Capacidade Máxima</label>
              <input 
                type="number" 
                id="capacidade" 
                className={`form-control ${errors.capacidade ? 'is-invalid' : ''}`} 
                {...register("capacidade", { valueAsNumber: true })} 
              />
              {errors.capacidade && <div className="invalid-feedback">{errors.capacidade.message}</div>}
            </div>
            
            <div className="col-12">
              <button className="btn btn-success" type="submit">
                <i className="bi bi-door-open me-2"></i>Cadastrar Sala
              </button>
            </div>
          </form>
        </div>
      </div>
      
      <h3>Listagem de Salas</h3>
      <table className="table table-striped table-responsive">
        <thead>
          <tr>
            <th>ID</th>
            <th>Número</th>
            <th>Capacidade</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {salas.map((sala) => (
            <tr key={sala.id}>
              <td>{sala.id}</td>
              <td>Sala {sala.numero}</td>
              <td>{sala.capacidade} assentos</td>
              <td>
                <button 
                  className="btn btn-danger btn-sm" 
                  onClick={() => handleExcluir(sala.id!, sala.numero)}
                  title="Excluir"
                >
                  <i className="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SalaPage;