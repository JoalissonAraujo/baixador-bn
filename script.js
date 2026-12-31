(async function() {
    if (!window.jspdf) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        document.head.appendChild(script);
        await new Promise(resolve => script.onload = resolve);
    }

    const { jsPDF } = window.jspdf;
    const total = parseInt(prompt("Quantas páginas deseja capturar em TAMANHO ORIGINAL?", "5"), 10);
    if (!total || isNaN(total) || total < 1) return;

    const sleep = ms => new Promise(r => setTimeout(r, ms));

    // Aviso flutuante para a pessoa leiga acompanhar o progresso sem abrir o F12
    let badge = document.getElementById('bn-status-badge');
    if (!badge) {
        badge = document.createElement('div');
        badge.id = 'bn-status-badge';
        Object.assign(badge.style, {
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            background: '#1e293b',
            color: '#fff',
            padding: '12px 18px',
            borderRadius: '8px',
            fontFamily: 'Arial, sans-serif',
            fontSize: '14px',
            zIndex: '999999',
            boxShadow: '0 4px 14px rgba(0,0,0,0.35)'
        });
        document.body.appendChild(badge);
    }
    const setStatus = (msg) => {
        badge.textContent = msg;
        console.log(msg);
    };

    function getMainImg() {
        const imgs = Array.from(document.querySelectorAll('img')).filter(img => img.complete && img.naturalWidth > 300);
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

    let pdf = null;

    for (let i = 0; i < total; i++) {
        setStatus(`Capturando página ${i + 1} de ${total}...`);

        const btnZoom100 = document.querySelector('#Zoom100Btn');
        const imgAntes = getMainImg();
        const srcAntes = imgAntes ? imgAntes.src : '';

        if (btnZoom100) {
            btnZoom100.click();
            for (let t = 0; t < 24; t++) {
                await sleep(500);
                const cur = getMainImg();
                if (cur && cur.src !== srcAntes) break;
            }
            await sleep(500);
        }

        const targetImg = getMainImg();
        if (!targetImg) {
            setStatus(`Imagem não encontrada na página ${i + 1}.`);
            break;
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
            setStatus(`✓ Página ${i + 1}/${total} capturada!`);
        } catch (err) {
            setStatus(`Erro na página ${i + 1}.`);
            console.error(err);
            break;
        }

        if (i < total - 1) {
            const btnNext = document.querySelector('#btnProx, input[title*="Próxima"], a[title*="Próxima"], input[id*="Next"]');
            if (btnNext) {
                btnNext.click();
                for (let t = 0; t < 24; t++) {
                    await sleep(500);
                    const cur = getMainImg();
                    if (cur && cur.src !== currentSrc) break;
                }
                await sleep(600);
            } else {
                setStatus('Fim das páginas. Salvando PDF...');
                break;
            }
        }
    }

    if (pdf) {
        pdf.save('Biblioteca_Nacional_TamanhoOriginal.pdf');
        setStatus('✓ PDF salvo com sucesso!');
        setTimeout(() => badge.remove(), 5000);
    }
})();