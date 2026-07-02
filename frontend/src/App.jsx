import { useState, useEffect } from 'react';
import './App.css';

function ProjetoCard({ titulo, tecnologia, descricao, autor }) {
  return (
    <div className="projeto-card">
      <h3>{titulo}</h3>
      <p className="tecnologia"><strong>Tecnologia Principal:</strong> {tecnologia}</p>
      <p className="descricao">{descricao}</p>
      {autor && <p className="autor"><strong>Desenvolvedor:</strong> {autor}</p>}
    </div>
  );
}

function App() {
  const [projetos, setProjetos] = useState([]);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function carregarProjetos() {
      try {
        const resposta = await fetch('http://localhost:3333/projetos');
        if (!resposta.ok) {
          throw new Error('Erro ao buscar dados do servidor');
        }
        const dados = await resposta.json();
        setProjetos(dados);
      } catch (err) {
        console.error(err);
        setErro('Não foi possível conectar à API.');
      }
    }

    carregarProjetos();
  }, []);

  return (
    <div className="app-container">
      <h1>Repositório de Projetos</h1>
      
      {erro && <p className="mensagem-erro">{erro}</p>}
      
      <div className="projetos-grid">
        {projetos.map(item => (
          <ProjetoCard 
            key={item.id} 
            titulo={item.titulo} 
            tecnologia={item.tecnologiaPrincipal} 
            descricao={item.descricao}
            autor={item.developer ? item.developer.nome : null}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
