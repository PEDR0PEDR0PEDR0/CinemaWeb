// src/pages/FilmePage.tsx

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Filme, FilmePayload } from '../types';
import { FilmeSchema, GeneroMap } from '../types';
import { getFilmes, createFilme, deleteFilme } from '../api';

const FilmePage = () => {
  const [filmes, setFilmes] = useState<Filme[]>([]);
  const [loading, setLoading] = useState(true);

  const defaultValues: FilmePayload = {
    titulo: '',
    sinopse: '',
    duracao: 0,
    classificacao: '',
    elenco: '',
    genero: GeneroMap.ACAO, // Valor padrão seguro
    dataInicioExibicao: new Date().toISOString().substring(0, 10),
    dataFinalExibicao: new Date().toISOString().substring(0, 10),
  };

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FilmePayload>({
    // CORREÇÃO: Reintroduzindo 'as any' para resolver o conflito de tipagem com z.coerce.number()
    resolver: zodResolver(FilmeSchema) as any,
    defaultValues: defaultValues,
  });

  useEffect(() => {
    fetchFilmes();
  }, []);

  const fetchFilmes = async () => {
    try {
      const data = await getFilmes();
      setFilmes(data);
    } catch (error) {
      console.error("Erro ao buscar filmes:", error);
      alert("Erro ao buscar filmes. Verifique o console ou se o json-server está rodando.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: SubmitHandler<FilmePayload> = async (data) => {
    try {
      await createFilme(data);
      alert('Filme cadastrado com sucesso!');
      reset(defaultValues);
      fetchFilmes();
    } catch (error) {
      console.error("Erro ao cadastrar filme:", error);
      alert("Erro ao cadastrar filme. Verifique o console.");
    }
  };

  // O ID agora é tratado como string
  const handleExcluir = async (id: string, titulo: string) => {
    if (window.confirm(`Tem certeza que deseja excluir o filme: ${titulo}?`)) {
      try {
        await deleteFilme(id);
        alert('Filme excluído com sucesso!');
        fetchFilmes();
      } catch (error) {
        alert("Erro ao excluir filme.");
        console.error(error);
      }
    }
  };

  if (loading) return <p className="text-center mt-5">Carregando filmes...</p>;

  return (
    <div> 
      <h2 className="mb-4"><i className="bi bi-clapperboard me-2"></i>Módulo de Filmes</h2>
      
      <div className="card mb-4">
        <div className="card-header">
          Cadastro de Novo Filme
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} className="row g-3">
            
            <div className="col-md-6">
              <label htmlFor="titulo" className="form-label">Título</label>
              <input type="text" className={`form-control ${errors.titulo ? 'is-invalid' : ''}`} id="titulo" {...register("titulo")} />
              {errors.titulo && <div className="invalid-feedback">{errors.titulo.message}</div>}
            </div>

            <div className="col-md-6">
              <label htmlFor="genero" className="form-label">Gênero</label>
              <select className={`form-select ${errors.genero ? 'is-invalid' : ''}`} id="genero" {...register("genero")}>
                {Object.values(GeneroMap).map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              {errors.genero && <div className="invalid-feedback">{errors.genero.message}</div>}
            </div>

            {/* DURAÇÃO - Mantido valueAsNumber: true */}
            <div className="col-md-4">
              <label htmlFor="duracao" className="form-label">Duração (minutos)</label>
              <input 
                type="number" 
                className={`form-control ${errors.duracao ? 'is-invalid' : ''}`} 
                id="duracao" 
                {...register("duracao", { valueAsNumber: true })} 
              />
              {errors.duracao && <div className="invalid-feedback">{errors.duracao.message}</div>}
            </div>
            
            <div className="col-md-4">
              <label htmlFor="classificacao" className="form-label">Classificação</label>
              <input type="text" className={`form-control ${errors.classificacao ? 'is-invalid' : ''}`} id="classificacao" {...register("classificacao")} />
              {errors.classificacao && <div className="invalid-feedback">{errors.classificacao.message}</div>}
            </div>

            <div className="col-md-4">
              <label htmlFor="elenco" className="form-label">Elenco Principal (opcional)</label>
              <input type="text" className="form-control" id="elenco" {...register("elenco")} />
            </div>

            <div className="col-md-6">
              <label htmlFor="dataInicioExibicao" className="form-label">Início da Exibição</label>
              <input type="date" className={`form-control ${errors.dataInicioExibicao ? 'is-invalid' : ''}`} id="dataInicioExibicao" {...register("dataInicioExibicao")} />
              {errors.dataInicioExibicao && <div className="invalid-feedback">{errors.dataInicioExibicao.message}</div>}
            </div>

            <div className="col-md-6">
              <label htmlFor="dataFinalExibicao" className="form-label">Fim da Exibição</label>
              <input type="date" className={`form-control ${errors.dataFinalExibicao ? 'is-invalid' : ''}`} id="dataFinalExibicao" {...register("dataFinalExibicao")} />
              {errors.dataFinalExibicao && <div className="invalid-feedback">{errors.dataFinalExibicao.message}</div>}
            </div>

            <div className="col-12">
              <label htmlFor="sinopse" className="form-label">Sinopse</label>
              <textarea className={`form-control ${errors.sinopse ? 'is-invalid' : ''}`} id="sinopse" rows={3} {...register("sinopse")}></textarea>
              {errors.sinopse && <div className="invalid-feedback">{errors.sinopse.message}</div>}
            </div>

            <div className="col-12">
              <button className="btn btn-success" type="submit">
                <i className="bi bi-plus-circle me-2"></i>Cadastrar Filme
              </button>
            </div>
          </form>
        </div>
      </div>
      
      <h3>Listagem de Filmes</h3>
      <table className="table table-striped table-responsive">
        <thead>
          <tr>
            <th>ID</th>
            <th>Título</th>
            <th>Duração</th>
            <th>Classificação</th>
            <th>Gênero</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {filmes.map((filme) => (
            <tr key={filme.id}>
              <td>{filme.id}</td>
              <td>{filme.titulo}</td>
              <td>{filme.duracao} min</td>
              <td>{filme.classificacao}</td>
              <td>{filme.genero}</td>
              <td>
                <button 
                  className="btn btn-danger btn-sm" 
                  onClick={() => handleExcluir(filme.id!, filme.titulo)}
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

export default FilmePage;