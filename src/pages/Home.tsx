// src/pages/Home.tsx

const Home = () => {
  return (
    // Removida qualquer classe 'container' ou 'container-fluid' aqui.
    <div className="text-center">
      <h2>Bem-vindo ao CinemaWeb</h2>
      <p>Use o menu de navegação acima para gerenciar filmes, salas e sessões.</p>
      
      <i className="bi bi-gear-fill display-1 text-primary mt-5"></i>
    </div>
  );
};

export default Home;