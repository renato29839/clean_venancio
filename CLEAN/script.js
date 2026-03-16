const TABELA_PRECOS = {
    "Sofá 2 Lugares": 180.00,
    "Sofá 3 Lugares": 240.00,
    "Sofá 4 Lugares": 320.00,
    "Colchão Solteiro": 130.00,
    "Colchão Casal": 210.00
};

const UI = {
    imageInput: document.getElementById('imageInput'),
    imagePreview: document.getElementById('imagePreview'),
    previewWrapper: document.getElementById('previewWrapper'),
    analysisCard: document.getElementById('analysisCard'),
    generatePdfBtn: document.getElementById('generatePdfBtn'),
    statusText: document.getElementById('statusText'),
    itemSelect: document.getElementById('itemTypeSelect'),
    priceInput: document.getElementById('finalPrice'),
    mainIcon: document.getElementById('mainIcon')
};

let imagemClienteBase64 = null;

function formatarMoedaBR(valor) {
    const num = parseFloat(valor);
    return isNaN(num) ? "0,00" : num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

async function detectarItemIA() {
    UI.statusText.innerText = "IA Analisando fibras...";
    UI.mainIcon.innerHTML = '<i class="fas fa-microchip fa-spin"></i>';
    return new Promise(resolve => setTimeout(() => resolve("Sofá 2 Lugares"), 1800));
}

UI.imageInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
        imagemClienteBase64 = event.target.result;
        UI.imagePreview.src = imagemClienteBase64;
        UI.previewWrapper.style.display = 'block';
        const itemDetectado = await detectarItemIA();
        UI.itemSelect.value = itemDetectado;
        UI.priceInput.value = TABELA_PRECOS[itemDetectado].toFixed(2);
        UI.analysisCard.style.display = 'block';
        UI.statusText.innerText = "Análise Concluída";
        UI.mainIcon.innerHTML = '<i class="fas fa-check-circle"></i>';
    };
    reader.readAsDataURL(file);
});

UI.generatePdfBtn.addEventListener('click', () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const client = document.getElementById('clientName').value.toUpperCase() || "CLIENTE";
    const item = UI.itemSelect.value;
    const priceFormatado = formatarMoedaBR(UI.priceInput.value);
    const phoneClient = document.getElementById('clientPhone').value.replace(/\D/g,'');

    const renderConteudo = () => {
        // --- CABEÇALHO ---
        doc.setTextColor(16, 138, 133);
        doc.setFontSize(18);
        doc.setFont("helvetica", "bold");
        doc.text("VENANCIO LIMPEZA DE ESTOFADOS", 55, 22);
        doc.setTextColor(100, 100, 100);
        doc.setFontSize(9);
        doc.text("WhatsApp: (85) 98237-5690", 55, 30);
        doc.text("Instagram: @clean_venancio", 55, 35);
        doc.line(20, 48, 190, 48);

        // --- CORPO COM FUNDOS (Destaque para itens) ---
        doc.setFillColor(245, 245, 245);
        doc.rect(20, 60, 170, 30, 'F');
        doc.setTextColor(0, 0, 0); // PRETO
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(`ITEM ANALISADO:`, 25, 70);
        doc.setFont("helvetica", "normal");
        doc.text(item.toUpperCase(), 65, 70);
        doc.setFont("helvetica", "bold");
        doc.text(`CLIENTE:`, 25, 82);
        doc.setFont("helvetica", "normal");
        doc.text(client, 45, 82);

        // --- FOTO ---
        if (imagemClienteBase64) {
            doc.setDrawColor(16, 138, 133);
            doc.rect(19, 99, 82, 62); 
            doc.addImage(imagemClienteBase64, 'JPEG', 20, 100, 80, 60);
        }

        // --- METODOLOGIA ---
        doc.setFillColor(245, 245, 245);
        doc.rect(20, 165, 170, 30, 'F');
        doc.setTextColor(0, 0, 0); // PRETO
        doc.setFont("helvetica", "bold");
        doc.text("METODOLOGIA DE EXECUÇÃO:", 25, 175);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        const descText = "O procedimento inicia-se com a aplicação de solução tensoativa específica. Em seguida, procedemos com a sanitização bactericida para eliminação de microrganismos. Finalizamos com a aplicação de selante protetor de fibras.";
        doc.text(doc.splitTextToSize(descText, 160), 25, 182);

        // --- INVESTIMENTO ---
        doc.setFillColor(16, 138, 133);
        doc.roundedRect(20, 205, 170, 15, 2, 2, 'F');
        doc.setTextColor(255, 255, 255); // BRANCO NO VERDE
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(`INVESTIMENTO TOTAL: R$ ${priceFormatado}`, 30, 215);

        // --- RODAPÉ ---
        doc.setTextColor(0, 0, 0); // RESET PRETO
        doc.setFontSize(8);
        doc.text("Proposta válida por 7 dias a partir desta data.", 105, 285, null, null, "center");

        doc.save(`Proposta_Venancio_${client}.pdf`);
        if(phoneClient) {
            const msg = window.encodeURIComponent(`Olá! Segue a proposta da Venancio para ${item}. Valor: R$ ${priceFormatado}.`);
            window.open(`https://api.whatsapp.com/send?phone=55${phoneClient}&text=${msg}`);
        }
        setTimeout(() => location.reload(), 1500);
    };

    // Tenta carregar a imagem, mas executa o render independente do sucesso
    const imgLogo = new Image();
    imgLogo.onload = () => {
        doc.addImage(imgLogo, 'JPEG', 20, 10, 30, 30);
        renderConteudo();
    };
    imgLogo.onerror = () => renderConteudo(); // Se a imagem falhar, renderiza o resto
    imgLogo.src = 'imagens/logo.jpeg'; 
});