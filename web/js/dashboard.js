'use strict';

const SCENES = [
    { label: 'Entrada', animals: [
        { id: 'A', x: 230, y: 388, kg: 120, label: 'calmo' },
        { id: 'B', x: 535, y: 431, kg: 180, label: 'alimentando' },
    ] },
    { label: 'Grupo', animals: [
        { id: 'A', x: 275, y: 398, kg: 120, label: 'caminhando' },
        { id: 'B', x: 510, y: 441, kg: 180, label: 'alimentando' },
        { id: 'C', x: 630, y: 376, kg: 150, label: 'alimentando' },
    ] },
    { label: 'Sem registros', animals: [] },
];

const get = (id) => document.getElementById(id);
const stepLabel = (i) => `${i + 1} / ${SCENES.length}`;
let active = 0;
let timer = null;
const history = [];

function svgNode(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    return node;
}

function draw(animal) {
    const group = svgNode('g', { transform: `translate(${animal.x} ${animal.y})` });
    group.append(svgNode('rect', { x: -48, y: -42, width: 106, height: 77, rx: 10, fill: 'none', stroke: '#fef08a', 'stroke-width': 3 }),
        svgNode('ellipse', { cx: 0, cy: 0, rx: 32, ry: 18, fill: '#213326' }),
        svgNode('circle', { cx: 29, cy: -9, r: 13, fill: '#213326' }));
    const tag = svgNode('text', { x: 0, y: -21, 'text-anchor': 'middle', fill: '#fef08a', 'font-size': 18, 'font-weight': 700 });
    tag.textContent = animal.id;
    group.append(tag);
    return group;
}

function dominant(animals) {
    if (!animals.length) return 'Sem dados';
    const counts = new Map();
    for (const animal of animals) counts.set(animal.label, (counts.get(animal.label) ?? 0) + 1);
    const top = Math.max(...counts.values());
    const winners = [...counts].filter(([, count]) => count === top).map(([name]) => name);
    return winners.length === 1 ? winners[0] : 'Sem predominância';
}

function drawScene() {
    const { label, animals } = SCENES[active];
    const previous = SCENES[active - 1]?.animals.length;
    const count = animals.length;
    const change = previous === undefined ? null : count - previous;
    get('total-animals').textContent = String(count);
    get('avg-weight').textContent = count ? `${Math.round(animals.reduce((sum, item) => sum + item.kg, 0) / count)} kg` : '—';
    get('behavior-status').textContent = dominant(animals);
    get('animals-change').textContent = change === null ? 'Quadro inicial' : `${change > 0 ? '+' : ''}${change} vs. anterior`;
    get('session-time').textContent = stepLabel(active);
    get('detection-count').textContent = `Quadro ${stepLabel(active)} · ${label}`;
    get('animals-layer').replaceChildren(...animals.map(draw));
    const rows = animals.map((item) => {
        const row = document.createElement('div');
        row.className = 'animal-item';
        row.textContent = `Indivíduo ${item.id} · ${item.kg} kg fictícios · ${item.label}`;
        return row;
    });
    get('animal-list').replaceChildren(...(rows.length ? rows : [document.createTextNode('Nenhum registro nesta etapa.')]));

    const marker = `${stepLabel(active)} · ${label} · ${count} registros`;
    history.push(marker);
    const events = history.map((event) => {
        const line = document.createElement('p');
        line.className = 'log-entry';
        line.textContent = event;
        return line;
    });
    get('log-container').replaceChildren(...events);
    get('activity-counts').replaceChildren(...SCENES.slice(0, active + 1).map((scene) => {
        const li = document.createElement('li');
        li.textContent = `${scene.label}: ${scene.animals.length}`;
        return li;
    }));
    setButtons();
}

function setButtons() {
    const ended = active >= SCENES.length - 1;
    get('play-demo').disabled = ended || timer !== null;
    get('next-demo').disabled = ended;
    get('pause-demo').disabled = timer === null;
}

function pause() {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
    setButtons();
}

function advance() {
    if (active >= SCENES.length - 1) return;
    active += 1;
    if (active >= SCENES.length - 1) pause();
    drawScene();
}

get('play-demo').addEventListener('click', () => {
    if (timer !== null || active >= SCENES.length - 1) return;
    timer = window.setInterval(advance, 1800);
    setButtons();
});
get('pause-demo').addEventListener('click', pause);
get('next-demo').addEventListener('click', () => { pause(); advance(); });
get('reset-demo').addEventListener('click', () => { pause(); active = 0; history.length = 0; drawScene(); });
drawScene();
