const URL_FILMES = "https://api.themoviedb.org/3/movie/now_playing";
const URL_GENEROS = "https://api.themoviedb.org/3/genre/movie/list";

const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyNGI2MDRhOGRkMmRkOWY5OGIwNDdkYzRmNWRlYTMwNyIsIm5iZiI6MTc3NzU1OTUzMS41NjQ5OTk4LCJzdWIiOiI2OWYzNjdlYjZkNDY1NTZkOGViNzIxN2YiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.7npxWyEU6UXnx4APUvFFLrAUtpMmatya1bbelWCNzKY";

const opcoes = {
    method: "GET",
    headers: {
        accept: "application/json",
        Authorization: `Bearer ${TOKEN}`
    }
};

let filmesOriginais = [];
let listaGeneros = [];

async function buscarGeneros() {
    const resposta = await fetch(URL_GENEROS + "?language=pt-BR", opcoes);
    const dados = await resposta.json();
    listaGeneros = dados.genres;
}

function getNomeGenero(ids) {
    let nomes = [];
    for (let i = 0; i < ids.length; i++) {
        for (let j = 0; j < listaGeneros.length; j++) {
            if (listaGeneros[j].id === ids[i]) {
                nomes.push(listaGeneros[j].name);
            }
        }
    }
    return nomes.join(", ");
}

async function buscarFilmes() {
    const mensagemDiv = document.getElementById('mensagem');
    mensagemDiv.textContent = "Carregando filmes...";
    
    const resposta = await fetch(URL_FILMES + "?language=pt-BR", opcoes);
    const dados = await resposta.json();
    filmesOriginais = dados.results;
    
    console.log("Filmes em cartaz:", filmesOriginais);
    
    mensagemDiv.textContent = filmesOriginais.length + " filmes encontrados!";
    exibirFilmesNaTela(filmesOriginais);
}

function exibirFilmesNaTela(filmes) {
    const listaFilmesDiv = document.getElementById('listaFilmes');
    listaFilmesDiv.innerHTML = '';
    
    for (let i = 0; i < filmes.length; i++) {
        const filme = filmes[i];
        
        const filmeDiv = document.createElement('div');
        filmeDiv.className = 'filme';
        
        let posterHtml = '';
        if (filme.poster_path) {
            posterHtml = '<img src="https://image.tmdb.org/t/p/w185' + filme.poster_path + '">';
        } else {
            posterHtml = '<div class="sem-poster">Sem poster</div>';
        }
        
        let generosTexto = getNomeGenero(filme.genre_ids);
        let descricaoTexto = filme.overview || "Sem descricao";
        
        filmeDiv.innerHTML = posterHtml +
            '<h2>' + filme.title + '</h2>' +
            '<p>Lançamento: ' + (filme.release_date || "Nao informada") + '</p>' +
            '<p>Avaliacao: ' + filme.vote_average + '/10</p>' +
            '<p>Generos: ' + generosTexto + '</p>' +
            '<p>Descricao: ' + descricaoTexto + '</p>';
        
        listaFilmesDiv.appendChild(filmeDiv);
    }
}

function filtrarFilmes() {
    const inputPesquisa = document.getElementById('campoPesquisa');
    const texto = inputPesquisa.value.toLowerCase();
    
    if (texto === "") {
        exibirFilmesNaTela(filmesOriginais);
        return;
    }
    
    const filtrados = filmesOriginais.filter(function(filme) {
        return filme.title.toLowerCase().includes(texto) || 
               (filme.overview && filme.overview.toLowerCase().includes(texto));
    });
    
    exibirFilmesNaTela(filtrados);
}

document.addEventListener('DOMContentLoaded', async function() {
    await buscarGeneros();
    await buscarFilmes();
    
    document.getElementById('campoPesquisa').onkeyup = filtrarFilmes;
});