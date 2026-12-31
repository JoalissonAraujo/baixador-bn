(async function () {
    // Impede rodar duas vezes ao mesmo tempo
    if (window.__bnCapturando) {
        alert('Uma captura já está em andamento! Use o botão "Cancelar" no canto da tela se quiser parar.');
        return;
    }

    // 1. Carrega a biblioteca jsPDF se ainda não estiver na página
    if (!window.jspdf) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        document.head.appendChild(script);
        await new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
        });
    }

    const { jsPDF } = window.jspdf;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const LOTE_MAX = 20;
    const LARGURA_MIN_ALTA_RES = 900;

    // Tenta descobrir o número da página atual e o total no visualizador da BN
    function detectarPaginas() {
        let atual = 1;
        let total = 0;

        const inputPag = document.querySelector('#txtPag, input[id*="Pag"], input[name*="Pag"]');
        if (inputPag && parseInt(inputPag.value, 10) > 0) {
            atual = parseInt(inputPag.value, 10);
        }

        const textoPagina = document.body.innerText;
        const matchTotal = textoPagina.match(/(?:de|\/)\s*(\d+)\s*(?:páginas?|pág\.?)/i);
        if (matchTotal) {
            total = parseInt(matchTotal[1], 10);
        }
        return { atual, total };
    }

    // 2. Modal de configuração visual para o usuário escolher exatamente o que baixar
    function abrirConfiguracao() {
        return new Promise((resolve) => {
            const { atual, total } = detectarPaginas();
            const oldModal = document.getElementById('bn-config-modal');
            if (oldModal) oldModal.remove();

            const overlay = document.createElement('div');
            overlay.id = 'bn-config-modal';
            Object.assign(overlay.style, {
                position: 'fixed',
                inset: '0',
                background: 'rgba(15, 23, 42, 0.72)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: '1000000',
                fontFamily: 'Arial, sans-serif'
            });

            overlay.innerHTML = `
                <div style="background:#ffffff; color:#0f172a; width:360px; max-width:92vw; border-radius:12px; padding:20px; box-shadow:0 12px 32px rgba(0,0,0,0.4);">
                    <h3 style="margin:0 0 12px 0; font-size:17px; color:#1e40af;">Baixar Jornal em PDF (Alta Resolução)</h3>

                    <label style="display:block; font-size:13px; font-weight:bold; margin-bottom:4px;">Nome do arquivo PDF:</label>
                    <input id="bn-cfg-nome" type="text" value="Jornal_Biblioteca_Nacional"
                        style="width:100%; box-sizing:border-box; padding:8px; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:14px; font-size:13px;">

                    <label style="display:block; font-size:13px; font-weight:bold; margin-bottom:6px;">O que você deseja baixar?</label>

                    <div style="display:flex; flex-direction:column; gap:8px; font-size:13px; margin-bottom:14px;">
                        <label style="cursor:pointer; display:flex; align-items:center; gap:6px;">
                            <input type="radio" name="bn-modo" value="atual" checked>
                            A partir da página atual (quantidade fixa)
                        </label>
                        <div id="bn-box-atual" style="margin-left:22px;">
                            Quantidade de páginas:
                            <input id="bn-cfg-qtd" type="number" min="1" value="10"
                                style="width:70px; padding:4px 6px; border:1px solid #cbd5e1; border-radius:4px; margin-left:4px;">
                        </div>

                        <label style="cursor:pointer; display:flex; align-items:center; gap:6px;">
                            <input type="radio" name="bn-modo" value="intervalo">
                            Escolher intervalo (De qual até qual)
                        </label>
                        <div id="bn-box-intervalo" style="margin-left:22px; display:none;">
                            Da pág.
                            <input id="bn-cfg-inicio" type="number" min="1" value="${atual}"
                                style="width:62px; padding:4px 6px; border:1px solid #cbd5e1; border-radius:4px;">
                            até a pág.
                            <input id="bn-cfg-fim" type="number" min="1" value="${total > atual ? Math.min(total, atual + 9) : atual + 9}"
                                style="width:62px; padding:4px 6px; border:1px solid #cbd5e1; border-radius:4px;">
                        </div>

                        <label style="cursor:pointer; display:flex; align-items:center; gap:6px;">
                            <input type="radio" name="bn-modo" value="todas">
                            Todas as páginas (a partir da pág. 1 até o fim)
                        </label>
                    </div>

                    ${total > 0 ? `<div style="font-size:11px; color:#64748b; margin-bottom:12px;">Detectado no site: página ${atual} de ${total}.</div>` : `<div style="font-size:11px; color:#64748b; margin-bottom:12px;">Página atual estimada: ${atual}.</div>`}

                    <div style="display:flex; gap:8px; justify-content:flex-end;">
                        <button id="bn-cfg-cancel" style="padding:8px 14px; background:#e2e8f0; color:#334155; border:none; border-radius:6px; cursor:pointer; font-weight:bold;">Cancelar</button>
                        <button id="bn-cfg-start" style="padding:8px 16px; background:#2563eb; color:#fff; border:none; border-radius:6px; cursor:pointer; font-weight:bold;">Iniciar Download</button>
                    </div>
                </div>
            `;

            document.body.appendChild(overlay);

            const radios = overlay.querySelectorAll('input[name="bn-modo"]');
            const boxAtual = overlay.querySelector('#bn-box-atual');
            const boxIntervalo = overlay.querySelector('#bn-box-intervalo');

            radios.forEach(r => {
                r.addEventListener('change', () => {
                    boxAtual.style.display = r.value === 'atual' && r.checked ? 'block' : 'none';
                    boxIntervalo.style.display = r.value === 'intervalo' && r.checked ? 'block' : 'none';
                });
            });

            overlay.querySelector('#bn-cfg-cancel').onclick = () => {
                overlay.remove();
                resolve(null);
            };

            overlay.querySelector('#bn-cfg-start').onclick = () => {
                const modo = overlay.querySelector('input[name="bn-modo"]:checked').value;
                const nomeBruto = overlay.querySelector('#bn-cfg-nome').value.trim() || 'Jornal_Biblioteca_Nacional';
                const nomeBase = nomeBruto.replace(/[\\/:*?"<>|]/g, '_');

                let inicio = null; // null = começa de onde está aberto
                let quantidade = 1;
                let todas = false;

                if (modo === 'atual') {
                    quantidade = parseInt(overlay.querySelector('#bn-cfg-qtd').value, 10);
                    if (!quantidade || quantidade < 1) {
                        alert('Informe uma quantidade válida (maior que 0).');
                        return;
                    }
                } else if (modo === 'intervalo') {
                    inicio = parseInt(overlay.querySelector('#bn-cfg-inicio').value, 10);
                    const fim = parseInt(overlay.querySelector('#bn-cfg-fim').value, 10);
                    if (!inicio || !fim || inicio < 1 || fim < inicio) {
                        alert('Informe um intervalo válido (ex: da 5 até a 15).');
                        return;
                    }
                    quantidade = (fim - inicio) + 1;
                } else if (modo === 'todas') {
                    inicio = 1;
                    quantidade = total > 0 ? total : 9999; // 9999 até detectar fim da edição
                    todas = true;
                }

                overlay.remove();
                resolve({ nomeBase, modo, inicio, quantidade, todas });
            };
        });
    }

    const config = await abrirConfiguracao();
    if (!config) return;

    const { nomeBase, inicio, quantidade: total, todas } = config;
    window.__bnCapturando = true;
    let cancelado = false;

    // 3. Painel flutuante com barra de progresso e botão de Cancelar
    const oldPanel = document.getElementById('bn-status-panel');
    if (oldPanel) oldPanel.remove();

    const panel = document.createElement('div');
    panel.id = 'bn-status-panel';
    Object.assign(panel.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '300px',
        background: '#0f172a',
        color: '#f8fafc',
        padding: '14px 16px',
        borderRadius: '10px',
        fontFamily: 'Arial, sans-serif',
        fontSize: '13px',
        zIndex: '999999',
        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        border: '1px solid #334155'
    });

    panel.innerHTML = `
        <div style="font-weight:bold; margin-bottom:6px; color:#60a5fa;">Baixador Biblioteca Nacional</div>
        <div id="bn-msg" style="margin-bottom:8px; line-height:1.3;">Preparando captura...</div>
        <div style="background:#334155; border-radius:4px; height:8px; overflow:hidden; margin-bottom:10px;">
            <div id="bn-bar" style="background:#3b82f6; height:100%; width:0%; transition:width 0.3s;"></div>
        </div>
        <button id="bn-cancel-btn" style="width:100%; padding:7px; background:#ef4444; color:#fff; border:none; border-radius:6px; font-weight:bold; cursor:pointer;">
            Cancelar e salvar o que já baixou
        </button>
    `;
    document.body.appendChild(panel);

    const msgEl = document.getElementById('bn-msg');
    const barEl = document.getElementById('bn-bar');
    const cancelBtn = document.getElementById('bn-cancel-btn');

    cancelBtn.onclick = () => {
        cancelado = true;
        cancelBtn.disabled = true;
        cancelBtn.textContent = 'Finalizando e salvando...';
        msgEl.textContent = 'Cancelamento solicitado...';
    };

    const setStatus = (msg, progresso = null) => {
        msgEl.textContent = msg;
        if (progresso !== null) barEl.style.width = `${Math.min(100, Math.round(progresso))}%`;
        console.log('[BN]', msg);
    };

    function getMainImg() {
        const imgs = Array.from(document.querySelectorAll('img')).filter(
            img => img.complete && img.naturalWidth > 300
        );
        return imgs.sort((a, b) => (b.naturalWidth * b.naturalHeight) - (a.naturalWidth * a.naturalHeight))[0];
    }

    function blobToDataUrl(blob) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(blob);
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.90);
                URL.revokeObjectURL(url);
                resolve({ dataUrl, width: img.naturalWidth, height: img.naturalHeight });
            };
            img.onerror = reject;
            img.src = url;
        });
    }

    // Navega até a página inicial escolhida (se o usuário definiu intervalo ou "todas")
    async function irParaPagina(numPagina) {
        const inputPag = document.querySelector('#txtPag, input[id*="Pag"], input[name*="Pag"]');
        if (!inputPag) return false;
        if (parseInt(inputPag.value, 10) === numPagina) return true;

        const imgAntes = getMainImg();
        const srcAntes = imgAntes ? imgAntes.src : '';

        setStatus(`Indo para a página ${numPagina}...`, 0);
        inputPag.value = String(numPagina);
        inputPag.dispatchEvent(new Event('change', { bubbles: true }));
        inputPag.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, which: 13, bubbles: true }));

        const btnIr = document.querySelector('#btnIr, input[id*="btnIr"], input[title*="Ir"], button[title*="Ir"]');
        if (btnIr) btnIr.click();

        for (let t = 0; t < 24; t++) {
            await sleep(500);
            if (cancelado) return false;
            const cur = getMainImg();
            if (cur && cur.src !== srcAntes) break;
        }
        await sleep(700);
        return true;
    }

    async function forcarAltaResolucao(srcAnterior) {
        const btnZoom100 = document.querySelector('#Zoom100Btn');
        if (!btnZoom100) return getMainImg();

        for (let tentativa = 0; tentativa < 2; tentativa++) {
            btnZoom100.click();
            for (let t = 0; t < 24; t++) {
                await sleep(500);
                if (cancelado) return getMainImg();
                const cur = getMainImg();
                if (cur && cur.src !== srcAnterior && cur.naturalWidth >= LARGURA_MIN_ALTA_RES) {
                    await sleep(400);
                    return cur;
                }
            }
            const atual = getMainImg();
            if (atual && atual.naturalWidth >= LARGURA_MIN_ALTA_RES && atual.src !== srcAnterior) {
                return atual;
            }
        }
        return getMainImg();
    }

    function salvarPdfAtual(pdfInst, numParte, totalPaginasCapturadas) {
        if (!pdfInst || totalPaginasCapturadas === 0) return;
        const usaLotes = total > LOTE_MAX || todas;
        const nomeFinal = usaLotes ? `${nomeBase}_Parte${numParte}.pdf` : `${nomeBase}.pdf`;
        pdfInst.save(nomeFinal);
        console.log(`[BN] PDF salvo: ${nomeFinal}`);
    }

    // Se o usuário escolheu começar em uma página específica ou "Todas (a partir da 1)"
    if (inicio !== null) {
        await irParaPagina(inicio);
    }

    // 4. Loop principal de captura
    let pdf = null;
    let paginasNoLote = 0;
    let totalCapturadas = 0;
    let parte = 1;
    let ultimoSrcSalvo = '';

    for (let i = 0; i < total; i++) {
        if (cancelado) break;

        const rotuloTotal = todas && total === 9999 ? 'fim' : total;
        setStatus(`Página ${i + 1} de ${rotuloTotal}: carregando alta resolução...`, total === 9999 ? 50 : (i / total) * 100);

        const targetImg = await forcarAltaResolucao(ultimoSrcSalvo);
        if (cancelado) break;

        if (!targetImg) {
            setStatus(`Imagem não encontrada na página ${i + 1}. Salvando...`);
            break;
        }

        if (i > 0 && targetImg.src === ultimoSrcSalvo) {
            await sleep(1200);
            const retryImg = getMainImg();
            if (!retryImg || retryImg.src === ultimoSrcSalvo) {
                setStatus('Fim da edição detectado. Salvando PDF...');
                break;
            }
        }

        const currentSrc = targetImg.src;
        try {
            const resp = await fetch(currentSrc);
            const blob = await resp.blob();
            const { dataUrl, width, height } = await blobToDataUrl(blob);

            const orient = width > height ? 'l' : 'p';
            if (!pdf) {
                pdf = new jsPDF(orient, 'px', [width, height]);
            } else {
                pdf.addPage([width, height], orient);
            }
            pdf.addImage(dataUrl, 'JPEG', 0, 0, width, height, undefined, 'FAST');

            ultimoSrcSalvo = currentSrc;
            paginasNoLote++;
            totalCapturadas++;

            setStatus(`✓ Página ${i + 1}/${rotuloTotal} (${width}x${height}px)`, total === 9999 ? 50 : ((i + 1) / total) * 100);

            if (paginasNoLote >= LOTE_MAX && i < total - 1) {
                setStatus(`Salvando Parte ${parte} (${LOTE_MAX} páginas)...`);
                salvarPdfAtual(pdf, parte, paginasNoLote);
                pdf = null;
                paginasNoLote = 0;
                parte++;
                await sleep(800);
            }
        } catch (err) {
            setStatus(`Erro ao baixar página ${i + 1}. Salvando parcial...`);
            console.error('[BN]', err);
            break;
        }

        if (i < total - 1 && !cancelado) {
            const btnNext = document.querySelector('#btnProx, input[title*="Próxima"], a[title*="Próxima"], input[id*="Next"]');
            if (btnNext) {
                btnNext.click();
                for (let t = 0; t < 24; t++) {
                    await sleep(500);
                    if (cancelado) break;
                    const cur = getMainImg();
                    if (cur && cur.src !== currentSrc) break;
                }
                await sleep(600);
            } else {
                setStatus('Fim das páginas encontrado. Salvando PDF...');
                break;
            }
        }
    }

    // 5. Finaliza e salva o último PDF (ou único)
    if (pdf && paginasNoLote > 0) {
        salvarPdfAtual(pdf, parte, paginasNoLote);
    }

    window.__bnCapturando = false;
    cancelBtn.remove();

    if (totalCapturadas > 0) {
        setStatus(
            cancelado
                ? `Cancelado! ${totalCapturadas} página(s) salva(s) em PDF.`
                : `✓ Concluído! ${totalCapturadas} página(s) salva(s) em PDF.`,
            100
        );
    } else {
        setStatus('Nenhuma página foi salva.');
    }

    setTimeout(() => panel.remove(), 6000);
})();