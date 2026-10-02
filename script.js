// Endereço base da sua API rodando no Javalin
const API_URL = "http://localhost:7000/api/animais";

// Seleção de elementos da página
const formAnimal = document.getElementById("form-animal");
const btnCarregar = document.getElementById("btn-carregar");
const tabelaCorpo = document.getElementById("tabela-corpo");

// 1. Função para buscar a lista de animais no Javalin (GET)
async function carregarAnimais() {
  try {
    const resposta = await fetch(API_URL);
    if (!resposta.ok) throw new Error("Erro ao carregar dados do servidor");
    
    const animais = await resposta.json();

    // Limpa a tabela antes de preencher novamente
    tabelaCorpo.innerHTML = "";

    // Preenche as linhas da tabela com o retorno da API
    animais.forEach(animal => {
      const linha = document.createElement("tr");
      linha.innerHTML = `
        <td>${animal.id || '-'}</td>
        <td>${animal.brinco}</td>
        <td>${animal.raca}</td>
        <td>${animal.sexo}</td>
        <td>${animal.dataNascimento}</td>
      `;
      tabelaCorpo.appendChild(linha);
    });
  } catch (erro) {
    console.error("Erro na requisição:", erro);
  }
}

// 2. Função para enviar um novo animal para o Javalin (POST)
async function salvarAnimal(evento) {
  evento.preventDefault(); // Impede o recarregamento da página

  // Monta o objeto com os dados digitados na tela
  const novoAnimal = {
    brinco: document.getElementById("brinco").value,
    raca: document.getElementById("raca").value,
    sexo: document.getElementById("sexo").value,
    dataNascimento: document.getElementById("dataNascimento").value
  };

  try {
    const resposta = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(novoAnimal) // Converte o objeto em JSON
    });

    if (resposta.ok) {
      formAnimal.reset(); // Limpa o formulário
      carregarAnimais();  // Atualiza a tabela com o novo registro
    } else {
      alert("Erro ao cadastrar o animal no sistema.");
    }
  } catch (erro) {
    console.error("Erro no envio:", erro);
  }
}

// Eventos dos botões
formAnimal.addEventListener("submit", salvarAnimal);
btnCarregar.addEventListener("click", carregarAnimais);

// Carrega os dados na abertura da página
carregarAnimais();