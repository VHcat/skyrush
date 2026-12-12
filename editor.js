function edit() {
  const step = 42
  const distances = Array.from({length:19}, (_,i) => (i+1)*step)
  const tower = 4
  let distance = distances[0], type = 0
  let track = save.track.slice(), dirty = false
  const cells = [1,0,-1].flatMap(level => [-2,-1,0,1,2].map(lane => [lane,level]))

  modal('创造模式','点空白格放置，点物件移除。高塔独占一列，可从上方飞过。',`
    <div class="editor" style="display:grid;gap:10px">
      <div style="display:flex;gap:6px">
        <button type="button" data-editor="prev" style="padding-inline:7px">上一段</button>
        <select data-editor="segment" aria-label="选择航段" style="flex:1;padding-inline:4px;text-align:center">
          ${distances.map(d => `<option value="${d}"></option>`).join('')}
        </select>
        <button type="button" data-editor="next" style="padding-inline:7px">下一段</button>
      </div>
      <div role="group" aria-label="选择物件" style="display:flex;flex-wrap:wrap;gap:6px">
        ${types.map((name,i) => `<button type="button" data-editor="type" data-type="${i}"
          style="flex:1 0 min(62px,22%);padding-inline:4px;border-color:${colors[i]}">${name}</button>`).join('')}
      </div>
      <div class="grid" role="group" aria-label="从上到下为高、中、低空">
        ${cells.map(([lane,level]) => `<button type="button" data-editor="cell" data-lane="${lane}" data-level="${level}"></button>`).join('')}
      </div>
      <output aria-live="polite"></output>
      <div style="display:flex;gap:8px">
        <button type="button" data-editor="save" style="flex:1">保存</button>
        <button type="button" data-editor="fly" class="active" style="flex:1">保存并试飞</button>
      </div>
      <details>
        <summary style="cursor:pointer">导入 / 导出航线</summary>
        <textarea rows="2" aria-label="航线代码" placeholder="粘贴航线代码，导入后保存生效"
          style="width:100%;margin:8px 0;padding:6px;user-select:text;resize:vertical"></textarea>
        <button type="button" data-editor="import">导入</button>
        <button type="button" data-editor="export">导出</button>
      </details>
    </div>`)

  const panel = document.getElementById('panel')
  const editor = panel.querySelector('.content .editor')
  const select = editor.querySelector('select')
  const status = editor.querySelector('output')
  const code = editor.querySelector('textarea')
  const grid = editor.querySelectorAll('[data-editor="cell"]')
  const palette = editor.querySelectorAll('[data-editor="type"]')

  function occupied(items, d, x, y, kind) {
    return items.findIndex(([at,lane,level,t]) =>
      at === d && lane === x && (level === y || t === tower || kind === tower))
  }

  function render() {
    const counts = new Map()
    for (const [d] of track) counts.set(d, (counts.get(d) || 0)+1)
    distances.forEach((d,i) => {
      const count = d !== distance && counts.has(d) ? ` (${counts.get(d)})` : ''
      select.options[i].textContent = `第${i+1}段 · ${d}米` + count
    })
    select.value = distance
    editor.querySelector('[data-editor="prev"]').disabled = distance === distances[0]
    editor.querySelector('[data-editor="next"]').disabled = distance === distances[distances.length-1]
    palette.forEach((button,i) => {
      button.setAttribute('aria-pressed', i === type)
      button.style.background = i === type ? colors[i] : ''
      button.style.color = i === type ? '#181737' : ''
    })
    grid.forEach((button,i) => {
      const [lane,level] = cells[i]
      const item = track[occupied(track,distance,lane,level)]
      const label = item ? '移除'+types[item[3]] : '放置'+types[type]
      button.setAttribute('aria-label', `第 ${lane+3} 列，${['低','中','高'][level+1]}空，${label}`)
      button.textContent = item ? types[item[3]] : '＋'
      button.style.background = item ? colors[item[3]] : ''
      button.style.color = item ? '#181737' : ''
    })
    status.textContent = `本段 ${counts.get(distance) || 0} 个 · 全程 ${track.length} 个` + (dirty ? ' · 未保存' : '')
  }

  function importTrack() {
    let items
    try { items = JSON.parse(code.value) } catch { return false }
    if (!Array.isArray(items) || items.length > distances.length*cells.length) return false
    const draft = []
    for (const item of items) {
      if (!Array.isArray(item) || item.length !== 4 || !item.every(Number.isInteger)) return false
      const [d,x,y,t] = item
      if (!distances.includes(d) || Math.abs(x)>2 || Math.abs(y)>1 || t<0 || t>=types.length) return false
      if (occupied(draft,d,x,y,t) !== -1) return false
      draft.push(item)
    }
    track = draft
    return true
  }

  editor.addEventListener('change', event => {
    if (event.target !== select) return
    distance = Number(select.value)
    render()
  })
  editor.addEventListener('click', event => {
    const button = event.target.closest('button[data-editor]')
    if (!button || button.disabled) return
    const action = button.dataset.editor
    if (action === 'prev') distance -= step
    if (action === 'next') distance += step
    if (action === 'type') type = Number(button.dataset.type)
    if (action === 'cell') {
      const lane = Number(button.dataset.lane), level = Number(button.dataset.level)
      const index = occupied(track,distance,lane,level)
      if (index !== -1) track.splice(index,1)
      else if (type === tower && occupied(track,distance,lane,level,tower) !== -1) {
        status.textContent = '放置高塔前，请先移除本列的其他物件'
        return
      } else track.push([distance,lane,level,type])
      dirty = true
    }
    if (action === 'export') {
      code.value = JSON.stringify(track)
      code.focus()
      code.select()
      return
    }
    if (action === 'import') {
      if (!importTrack()) {
        status.textContent = '航线代码无效或物件重叠，原航线已保留'
        return
      }
      dirty = true
    }
    if (action === 'save' || action === 'fly') {
      save.track = track.slice()
      persist()
      dirty = false
      if (action === 'fly') {
        panel.close()
        start('custom')
      } else status.textContent = `已保存航线 · 共 ${track.length} 个物件`
      return
    }
    render()
  })
  render()
}
