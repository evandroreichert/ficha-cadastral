const TEMA_ESCURO = 'dark';
const TEMA_CLARO = 'light';

const TIPO_FICHA_CPF = 'cpf';
const TIPO_FICHA_CNPJ = 'cnpj';

let tipoFichaAtual = TIPO_FICHA_CPF;

const MAPA_ACENTOS = [
    { base: 'A', letras: /[ÀÁÂÃÄ]/g },
    { base: 'E', letras: /[ÈÉÊË]/g },
    { base: 'I', letras: /[ÌÍÎÏ]/g },
    { base: 'O', letras: /[ÒÓÔÕÖ]/g },
    { base: 'U', letras: /[ÙÚÛÜ]/g },
    { base: 'C', letras: /[Ç]/g },
    { base: 'N', letras: /[Ñ]/g },
    { base: 'a', letras: /[àáâãä]/g },
    { base: 'e', letras: /[èéêë]/g },
    { base: 'i', letras: /[ìíîï]/g },
    { base: 'o', letras: /[òóôõö]/g },
    { base: 'u', letras: /[ùúûü]/g },
    { base: 'c', letras: /[ç]/g },
    { base: 'n', letras: /[ñ]/g }
];

// ================================
// FUNÇÕES UTILITÁRIAS
// ================================

function removerAcentosECaracteresEspeciais(str) {
    if (!str) return '';

    return MAPA_ACENTOS.reduce((texto, acento) =>
        texto.replace(acento.letras, acento.base), str);
}

function obterValorCampo(id, uppercase = true) {
    const elemento = document.getElementById(id);
    if (!elemento) return '';

    let valor = elemento.value || '';

    const valorSemAcentos = removerAcentosECaracteresEspeciais(valor);

    return uppercase ? valorSemAcentos.toUpperCase() : valorSemAcentos;
}

function valorOuPadrao(valor, padrao = '') {
    return valor || padrao;
}

// ================================
// COLETA E PROCESSAMENTO DE DADOS
// ================================

function coletarDadosComuns() {
    return {
        protocolo: obterValorCampo('protocolo', false),
        origem_comercial: obterValorCampo(
            document.getElementById('origem_comercial').value === 'OUTRO' ? 'origem_outro' : 'origem_comercial'),
        tipo_atendimento: obterValorCampo('tipo_atendimento'),
        cep: obterValorCampo('cep', false),
        endereco_completo: obterValorCampo('endereco_completo'),
        referencia_completa: obterValorCampo('referencia_completa'),
        bairro: obterValorCampo('bairro'),
        telefone_principal: obterValorCampo('telefone_principal', false),
        telefone_recado: obterValorCampo('telefone_recado', false),
        plano_escolhido: obterValorCampo('plano_escolhido'),
        vencimento_mensalidade: obterValorCampo('vencimento_mensalidade'),
        taxa_instalacao: obterValorCampo('taxa_instalacao'),
        primeira_mensalidade: obterValorCampo('primeira_mensalidade'),
        acompanhante_nome: obterValorCampo('acompanhante_nome'),
        acompanhante_telefone: obterValorCampo('acompanhante_telefone', false),
        servico_adicional: obterValorCampo('servico_adicional'),
        observacoes: obterValorCampo('observacoes'),
        vendedora: obterValorCampo('vendedora'),
        periodo_instalacao: obterValorCampo('periodo_instalacao'),
        // PPPoE e senha diferenciam maiúsculas
        pppoe: obterValorCampo('pppoe', false),
        senha_pppoe: obterValorCampo('senha_pppoe', false)
    };
}

function coletarDadosFormularioCPF() {
    return {
        ...coletarDadosComuns(),
        cpf: obterValorCampo('cpf', false),
        nome_completo: obterValorCampo('nome_completo'),
        email: obterValorCampo('email', false)
    };
}

function coletarDadosFormularioCNPJ() {
    return {
        ...coletarDadosComuns(),
        cnpj: obterValorCampo('cnpj', false),
        nome_social: obterValorCampo('nome_social'),
        email: obterValorCampo('email_cnpj', false),
        ie: obterValorCampo('ie'),
        signatario_cpf: obterValorCampo('signatario_cpf', false),
        signatario_nome: obterValorCampo('signatario_nome')
    };
}

const MESES = ['JANEIRO', 'FEVEREIRO', 'MARCO', 'ABRIL', 'MAIO', 'JUNHO',
    'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];

function mesPrimeiraMensalidade(opcao) {
    const mes = new Date().getMonth() + (opcao === 'PARA O MES QUE VEM' ? 1 : 0);
    return MESES[mes % 12];
}

// cabecalho: título da ficha; identificacao: linhas específicas de CPF/CNPJ
function gerarTextoFicha(cabecalho, identificacao, dados) {
    const endereco = [dados.endereco_completo, dados.bairro, dados.cep && `CEP ${dados.cep}`]
        .filter(Boolean).join(', ');
    const acompanhante = [dados.acompanhante_nome, dados.acompanhante_telefone].filter(Boolean).join(' - ');

    let ficha = `${cabecalho}\n\n`;
    ficha += `PROTOCOLO DO ATENDIMENTO ONLINE: ${dados.protocolo}\n`;
    ficha += `COMO FICOU SABENDO DA SEANET: ${dados.origem_comercial}\n`;
    ficha += identificacao;
    ficha += `ENDERECO DA INSTALACAO COM REFERENCIA: ${endereco} - REF: ${dados.referencia_completa}\n`;
    ficha += `E-MAIL PRA ENVIO DE FATURAS: ${dados.email}\n`;
    ficha += `TELEFONE PRA ENVIO DOS BOLETOS + SEGUNDO FONE PRA RECADO: ${dados.telefone_principal} / ${dados.telefone_recado}\n`;
    ficha += `PLANO ESCOLHIDO: ${dados.plano_escolhido}\n`;
    ficha += `VENCIMENTO: ${dados.vencimento_mensalidade}\n`;
    ficha += `TAXA DE INSTALACAO E FORMA DE PAGAMENTO: ${dados.taxa_instalacao}\n`;
    ficha += `PRIMEIRA MENSALIDADE PROPORCIONAL PARA MES DE ${mesPrimeiraMensalidade(dados.primeira_mensalidade)} CLIENTE CIENTE VALORES.\n`;
    ficha += `OBSERVACOES: ${dados.observacoes}\n`;
    ficha += `NOME + CONTATO QUEM VAI ACOMPANHAR INSTALACAO: ${acompanhante}\n\n`;

    ficha += "*OS PARA TECNICO - VENDAS*\n\n";
    ficha += `TIPO DE SERVICO: ${dados.tipo_atendimento}\n`;
    ficha += `PERIODO DE INSTALACAO: ${dados.periodo_instalacao}\n`;
    ficha += `CONTATO (NOME ACOMPANHANTE): ${dados.acompanhante_nome}\n`;
    ficha += `TELEFONE: ${dados.acompanhante_telefone}\n`;
    ficha += `VENDEDOR: ${dados.vendedora}\n`;
    ficha += `ENDERECO: ${endereco}\n`;
    ficha += `PONTO DE REFERENCIA: ${dados.referencia_completa}\n`;
    ficha += `PLANO: ${dados.plano_escolhido}\n`;
    ficha += `SERVICO ADICIONAL: ${dados.servico_adicional}\n`;
    ficha += `OBSERVACAO: ${dados.observacoes}\n`;
    ficha += `PPPOE + SENHA = ${dados.pppoe} / ${dados.senha_pppoe}\n`;

    return ficha;
}

function ehContaAdicional() {
    return tipoFichaAtual === TIPO_FICHA_CPF && document.getElementById('ja_cliente').checked;
}

function gerarTextoFichaCPF(dados) {
    if (ehContaAdicional()) {
        return gerarTextoFicha('*FICHA CADASTRAL REGISTRO SISTEMA CONTA ADICIONAL*',
            `CPF OU CNPJ DO CADASTRO: ${dados.cpf}\n` +
            `NOME COMPLETO OU RAZAO SOCIAL: ${dados.nome_completo}\n`,
            { ...dados, origem_comercial: 'JA E CLIENTE' });
    }
    return gerarTextoFicha('*FICHA CADASTRAL REGISTRO SISTEMA CPF*',
        `CPF TITULAR: ${dados.cpf}\n` +
        `NOME COMPLETO: ${dados.nome_completo}\n`,
        dados);
}

function atualizarOrigemOutro() {
    const origem = document.getElementById('origem_comercial');
    const outro = document.getElementById('origem_outro');
    const mostrar = origem.value === 'OUTRO' && !origem.disabled;
    outro.hidden = !mostrar;
    outro.required = mostrar;
}

// Já cliente: origem não se aplica e o cadastro existente pode ser CPF ou CNPJ
function atualizarJaCliente() {
    const adicional = ehContaAdicional();
    document.getElementById('origem_comercial').disabled = adicional;
    atualizarOrigemOutro();
    document.getElementById('cpfLabel').textContent = adicional ? 'CPF ou CNPJ do Cadastro' : 'CPF Titular';
    document.getElementById('nomeLabel').textContent = adicional ? 'Nome Completo ou Razão Social' : 'Nome Completo';
    const cpf = document.getElementById('cpf');
    cpf.pattern = adicional ? '^([0-9]{11}|[0-9]{14})$' : '^[0-9]{11}$';
    cpf.title = adicional ? 'Insira um CPF (11 dígitos) ou CNPJ (14 dígitos).' : 'Insira um CPF válido com 11 dígitos.';
}

function gerarTextoFichaCNPJ(dados) {
    return gerarTextoFicha('*FICHA CADASTRAL REGISTRO SISTEMA CNPJ*\n(INCLUIR CONTRATO SOCIAL + CARTAO CNPJ)',
        `CNPJ: ${dados.cnpj}\n` +
        `RAZAO SOCIAL: ${dados.nome_social}\n` +
        `IE: ${dados.ie}\n` +
        `NOME + CPF QUEM ASSINA CNPJ: ${dados.signatario_nome} - ${dados.signatario_cpf}\n`,
        dados);
}

// ================================
// INTERFACE E INTERAÇÃO
// ================================

function exibirFicha(textoFicha) {
    const resultadoElement = document.getElementById('resultado');
    resultadoElement.textContent = textoFicha;
    resultadoElement.style.display = "block";
}

async function copiarParaAreaDeTransferencia(texto) {
    try {
        await navigator.clipboard.writeText(texto);
        return true;
    } catch (erro) {
        console.error('Erro ao copiar:', erro);
        return false;
    }
}

async function gerarFicha() {
    let dados;
    let textoFicha;

    if (tipoFichaAtual === TIPO_FICHA_CNPJ) {
        dados = coletarDadosFormularioCNPJ();
        textoFicha = gerarTextoFichaCNPJ(dados);
    } else {
        dados = coletarDadosFormularioCPF();
        textoFicha = gerarTextoFichaCPF(dados);
    }

    exibirFicha(textoFicha);

    const sucessoCopia = await copiarParaAreaDeTransferencia(textoFicha);

    if (sucessoCopia) {
        showToast('Ficha copiada para a área de transferência!');
    } else {
        showToast('Erro ao copiar ficha!', true);
    }
}

function limparFormulario() {
    document.getElementById('cadastroForm').reset();
    atualizarJaCliente();
    const resultadoElement = document.getElementById('resultado');
    resultadoElement.textContent = '';
    resultadoElement.style.display = "none";

    showToast('Formulário limpo!');
}

function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show' + (isError ? ' error' : '');

    setTimeout(() => {
        toast.classList.remove('show', 'error');
    }, 3000);
}

// ================================
// ALTERNÂNCIA ENTRE CPF E CNPJ
// ================================

function alternarTipoFicha(novoTipo) {
    tipoFichaAtual = novoTipo;
    atualizarJaCliente();

    const titulo = document.getElementById('formTitulo');
    if (titulo) {
        titulo.textContent = novoTipo === TIPO_FICHA_CNPJ
            ? 'Ficha Cadastral CNPJ'
            : 'Ficha Cadastral CPF';
    }

    document.querySelectorAll('.tipo-ficha-btn').forEach(btn => {
        const ativo = btn.dataset.tipo === novoTipo;
        btn.classList.toggle('active', ativo);
        btn.setAttribute('aria-selected', ativo ? 'true' : 'false');
    });

    document.querySelectorAll('.form-section[data-tipo]').forEach(secao => {
        const visivel = secao.dataset.tipo === novoTipo;
        secao.style.display = visivel ? '' : 'none';

        secao.querySelectorAll('input, select, textarea').forEach(campo => {
            if (visivel) {
                if (campo.dataset.originalRequired === 'true') {
                    campo.setAttribute('required', '');
                }
            } else {
                if (campo.hasAttribute('required')) {
                    campo.dataset.originalRequired = 'true';
                    campo.removeAttribute('required');
                }
            }
        });
    });
}

function inicializarSeletorTipoFicha() {
    document.querySelectorAll('.form-section[data-tipo] input[required], .form-section[data-tipo] select[required], .form-section[data-tipo] textarea[required]').forEach(campo => {
        campo.dataset.originalRequired = 'true';
    });

    document.querySelectorAll('.tipo-ficha-btn').forEach(btn => {
        btn.addEventListener('click', () => alternarTipoFicha(btn.dataset.tipo));
    });

    document.querySelectorAll('.form-section[data-tipo="cnpj"]').forEach(secao => {
        secao.querySelectorAll('input, select, textarea').forEach(campo => {
            if (campo.hasAttribute('required')) {
                campo.dataset.originalRequired = 'true';
                campo.removeAttribute('required');
            }
        });
    });

    document.querySelectorAll('.form-section[data-tipo="cnpj"] label .required').forEach(span => {
        const input = span.closest('.form-group')?.querySelector('input, select, textarea');
        if (input) {
            input.dataset.originalRequired = 'true';
        }
    });
}

// ================================
// SISTEMA DE TEMA
// ================================

function configurarTema(modoClaro) {
    const logo = document.getElementById("logo");
    const themeLabel = document.getElementById("themeLabel");

    if (modoClaro) {
        document.body.classList.add("light-mode");
        themeLabel.textContent = "Light Mode";
        logo.src = "assets/light-logo.png";
        localStorage.setItem("theme", TEMA_CLARO);
    } else {
        document.body.classList.remove("light-mode");
        themeLabel.textContent = "Dark Mode";
        logo.src = "assets/dark-logo.png";
        localStorage.setItem("theme", TEMA_ESCURO);
    }
}

function inicializarApp() {
    const themeToggle = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("theme") || TEMA_ESCURO;

    configurarTema(savedTheme === TEMA_CLARO);
    themeToggle.checked = savedTheme === TEMA_CLARO;

    themeToggle.addEventListener("change", function() {
        configurarTema(themeToggle.checked);
    });
}

// ================================
// FORMATAÇÃO AUTOMÁTICA DE CAMPOS
// ================================

function aplicarFormatoNumerico(id, maxDigitos) {
    const input = document.getElementById(id);
    if (!input) return;

    input.addEventListener('input', function(e) {
        const max = typeof maxDigitos === 'function' ? maxDigitos() : maxDigitos;
        e.target.value = e.target.value.replace(/\D/g, '').substring(0, max);
    });
}

function configurarFormatacaoAutomatica() {
    aplicarFormatoNumerico('cpf', () => ehContaAdicional() ? 14 : 11);
    aplicarFormatoNumerico('cnpj', 14);
    aplicarFormatoNumerico('signatario_cpf', 11);
    aplicarFormatoNumerico('cep', 8);


    const telefoneIds = ['telefone_principal', 'telefone_recado', 'acompanhante_telefone'];
    telefoneIds.forEach(id => aplicarFormatoNumerico(id, 11));
}

// ================================
// INICIALIZAÇÃO
// ================================

document.addEventListener('DOMContentLoaded', function() {
    configurarFormatacaoAutomatica();
    inicializarSeletorTipoFicha();
    document.getElementById('ja_cliente').addEventListener('change', atualizarJaCliente);
    document.getElementById('origem_comercial').addEventListener('change', atualizarOrigemOutro);
    inicializarApp();
});
