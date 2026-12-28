/* ----- DADOS DAS EXPEDIÇÕES REALIZADAS
 * Cada item corresponde a uma pasta em assets/expedicoes/.
 * name = destino; date = período; cover = capa do card;
 * photos = galeria (file: caminho, caption: legenda);
 * story = parágrafos do relato; video = arquivo opcional (remova se não houver).
 * Conteúdo de exemplo autorizado para a prévia local. Substituir pelos registros reais.
 */
const archiveEntries = [
    {
        "name": "Pico Paraná",
        "date": "11 e 12 de maio",
        "photos": [
            {
                "file": "assets/expedicoes/01/01.jpg",
                "caption": "Crista rochosa entre nuvens"
            },
            {
                "file": "assets/expedicoes/01/02.jpg",
                "caption": "Pedra, vegetação e neblina"
            },
            {
                "file": "assets/expedicoes/01/03.jpg",
                "caption": "Uma pausa diante das montanhas"
            }
        ],
        "video": "assets/expedicoes/01/video.mp4",
        "story": [
            "Entre trilhas, cristas e paisagens abertas, o caminho ganha espaço na memória. Este registro reúne o olhar da Pyrenaica sobre a montanha: as pausas, os detalhes e a vontade de seguir descobrindo.",
            "A fotografia prolonga a experiência e convida a voltar aos pequenos instantes do percurso. Explore os registros e acompanhe um pouco dessa atmosfera nas imagens e no vídeo."
        ],
        "cover": "assets/expedicoes/01/capa.jpg"
    },
    {
        "name": "Camapuã e Tucum",
        "date": "22 e 23 de junho",
        "photos": [
            {
                "file": "assets/expedicoes/02/01.jpg",
                "caption": "Pedra, vegetação e neblina"
            },
            {
                "file": "assets/expedicoes/02/02.jpg",
                "caption": "Crista rochosa entre nuvens"
            },
            {
                "file": "assets/expedicoes/02/03.jpg",
                "caption": "Uma pausa diante das montanhas"
            }
        ],
        "story": [
            "Caminhar, observar e dar tempo à paisagem. Um convite para guardar os detalhes da trilha, a textura das pedras e as diferentes formas que a montanha revela ao longo do caminho.",
            "Entre uma pausa e outra, o olhar encontra novas perspectivas. As imagens reunidas aqui traduzem essa vontade de estar presente e levar um pouco da natureza na memória."
        ],
        "cover": "assets/expedicoes/02/capa.jpg"
    },
    {
        "name": "Trekking do Condoriri",
        "date": "05 a 15 de julho",
        "photos": [
            {
                "file": "assets/expedicoes/03/01.jpg",
                "caption": "Caminhantes na trilha diante de um pico nevado"
            },
            {
                "file": "assets/expedicoes/03/02.jpg",
                "caption": "Um olhar para as montanhas nevadas"
            },
            {
                "file": "assets/expedicoes/03/03.jpg",
                "caption": "Caminhante na imensidão da paisagem"
            }
        ],
        "story": [
            "A imensidão da montanha muda a escala do olhar. Caminhantes, caminhos e horizontes se encontram em um registro dedicado à experiência de atravessar a paisagem com atenção.",
            "A cada fotografia, uma perspectiva do percurso: o grupo na trilha, os contornos das montanhas e os momentos de contemplação. Memórias que convidam a olhar mais de perto."
        ],
        "cover": "assets/expedicoes/03/capa.jpg"
    },
    {
        "name": "Pico dos Marins",
        "date": "13 e 14 de setembro",
        "photos": [
            {
                "file": "assets/expedicoes/04/01.jpg",
                "caption": "Uma pausa diante das montanhas"
            },
            {
                "file": "assets/expedicoes/04/02.jpg",
                "caption": "Pedra, vegetação e neblina"
            },
            {
                "file": "assets/expedicoes/04/03.jpg",
                "caption": "Crista rochosa entre nuvens"
            }
        ],
        "story": [
            "Há paisagens que convidam a uma pausa demorada. Entre o desenho das montanhas e a luz que transforma o horizonte, a caminhada encontra seu próprio ritmo.",
            "Esta seleção celebra o prazer de observar e compartilhar o caminho. São olhares que aproximam a experiência na natureza das lembranças que ficam depois da volta."
        ],
        "cover": "assets/expedicoes/04/capa.jpg"
    },
    {
        "name": "Morro do Couto e Pedra Altar",
        "date": "20 e 21 de setembro",
        "photos": [
            {
                "file": "assets/expedicoes/05/01.jpg",
                "caption": "Pedra, vegetação e neblina"
            },
            {
                "file": "assets/expedicoes/05/02.jpg",
                "caption": "Uma pausa diante das montanhas"
            },
            {
                "file": "assets/expedicoes/05/03.jpg",
                "caption": "Crista rochosa entre nuvens"
            }
        ],
        "story": [
            "O encontro entre pedra, céu e vegetação revela novos detalhes a cada passo. Um percurso também pode ser vivido assim: com curiosidade, tempo para observar e espaço para se surpreender.",
            "As fotografias contam essa relação com a paisagem, dos grandes horizontes às formas que chamam a atenção pelo caminho. Um convite para revisitar a montanha através do olhar."
        ],
        "cover": "assets/expedicoes/05/capa.jpg"
    },
    {
        "name": "Monte Roraima",
        "date": "12 a 21 de dezembro",
        "photos": [
            {
                "file": "assets/expedicoes/06/01.jpg",
                "caption": "Crista rochosa entre nuvens"
            },
            {
                "file": "assets/expedicoes/06/02.jpg",
                "caption": "Uma pausa diante das montanhas"
            },
            {
                "file": "assets/expedicoes/06/03.jpg",
                "caption": "Pedra, vegetação e neblina"
            }
        ],
        "story": [
            "Algumas viagens começam muito antes da partida e continuam na memória depois da volta. A vontade de conhecer, caminhar e descobrir novas paisagens faz parte dessa história.",
            "Reunimos aqui imagens que expressam o espírito das nossas expedições: presença, contemplação e respeito pela natureza. Registros para olhar com calma e sentir novamente o convite do caminho."
        ],
        "cover": "assets/expedicoes/06/capa.jpg"
    }
];

// Sincroniza os dados editáveis do carrossel com o conteúdo usado no modal.
const managedCopy = window.PYRENAICA_CONTENT?.sectionContent || {};
archiveEntries.forEach((entry, index) => {
    const cardNumber = index + 1;
    const prefix = `expedicoes-realizadas.card${cardNumber}_`;
    entry.name = managedCopy[`${prefix}title`] || entry.name;
    entry.date = managedCopy[`${prefix}date`] || entry.date;
    entry.cover = managedCopy[`${prefix}photo`] || entry.cover;
    const story = managedCopy[`${prefix}modal_story`];
    if (typeof story === 'string') entry.story = story.split(/\n\s*\n/).map(text => text.trim()).filter(Boolean);
    entry.photos = entry.photos.map((photo, photoIndex) => {
        const photoNumber = photoIndex + 1;
        return {
            file: managedCopy[`${prefix}modal_photo${photoNumber}`] || photo.file,
            caption: managedCopy[`${prefix}modal_caption${photoNumber}`] || photo.caption
        };
    });
    entry.video = managedCopy[`${prefix}modal_video`] ?? entry.video ?? '';
});

// Quando o PHP está disponível, os cards e os artigos vêm do painel do blog.
if (Array.isArray(window.PYRENAICA_CONTENT?.blogPosts)) {
    const posts = window.PYRENAICA_CONTENT.blogPosts;
    archiveEntries.splice(0, archiveEntries.length, ...posts.map(post => ({
        id: post.id,
        name: post.title,
        date: post.publication_date,
        kicker: post.kicker,
        cover: post.cover_path,
        excerpt: post.excerpt,
        story: String(post.body || '').split(/\n\s*\n/).map(text => text.trim()).filter(Boolean),
        photos: Array.isArray(post.gallery) ? post.gallery.filter(photo => photo.file) : [],
        video: post.video_path
    })));
    const track = document.querySelector('#memory-track');
    if (track) {
        const cards = archiveEntries.map((entry, index) => {
            const item = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'memory-card';
            button.dataset.memory = String(index);
            button.setAttribute('aria-label', `Ler publicação: ${entry.name}`);
            if (entry.cover) {
                const image = document.createElement('img');
                image.src = entry.cover;
                image.alt = '';
                image.loading = 'lazy';
                image.decoding = 'async';
                image.width = 600;
                image.height = 800;
                button.append(image);
            }
            const copy = document.createElement('span');
            copy.className = 'memory-copy';
            const kicker = document.createElement('span');
            kicker.className = 'memory-kicker';
            kicker.textContent = entry.kicker || 'BLOG PYRENAICA';
            const title = document.createElement('span');
            title.className = 'memory-title';
            title.textContent = entry.name;
            const date = document.createElement('span');
            date.className = 'memory-description';
            date.textContent = entry.date || '';
            copy.append(kicker, title, date);
            const arrow = document.createElement('span');
            arrow.className = 'memory-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '↗';
            button.append(copy, arrow);
            item.append(button);
            return item;
        });
        track.replaceChildren(...cards);
        const carousel = track.closest('.memories-carousel');
        if (carousel) carousel.hidden = cards.length === 0;
        const empty = document.querySelector('#blog-empty');
        if (empty) empty.hidden = cards.length !== 0;
    }
}
