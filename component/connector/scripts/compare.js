// Only user-selected, public bibliographic records enter this local operation.
// No provider reads, storage calls, model input or outbound side effects.
function main(input) {
  function reject() { throw new Error("Invalid comparison record") }
  if (!input || typeof input.lines !== "string" || input.lines.length > 7500) reject()
  const lines = input.lines.trim().split(/\r?\n/).filter(x => x.trim())
  if (!lines.length || lines.length > 8) reject()
  const fields = ["title","authors","journal","published","retracted"]
  const allowed = fields.concat(["provider","doi","id","url"])
  function doi(value) {
    if (value === undefined || value === "") return ""
    const normalized = value.trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i,"").toLowerCase()
    if (!/^10\.\d{4,9}\/[a-z0-9._;():+/-]{1,240}$/.test(normalized)) reject()
    if (normalized.split("/").some(part=>["", ".", ".."].includes(part))) reject()
    return normalized
  }
  function read(line) {
    let row
    try { row = JSON.parse(line) } catch (_) { reject() }
    if (!row || Array.isArray(row) || typeof row !== "object") reject()
    for (const key of Object.keys(row)) {
      if (!allowed.includes(key)) reject()
      const value = row[key]
      if (key === "retracted") {
        if (typeof value !== "boolean") reject()
      } else if (typeof value !== "string" || /[\u0000-\u001f\u007f\u2028\u2029]/.test(value)) reject()
    }
    if (!row.id || !row.title || !row.title.trim()) reject()
    row.doi = doi(row.doi)
    if (row.provider === "OpenAlex" && /^W[1-9]\d{0,18}$/.test(row.id)) {
      row.url = "https://openalex.org/" + row.id
    } else if (row.provider === "PubMed" && /^[1-9]\d{0,11}$/.test(row.id)) {
      row.url = "https://pubmed.ncbi.nlm.nih.gov/" + row.id + "/"
    } else if (row.provider === "Crossref" && row.doi && doi(row.id) === row.doi) {
      row.url = "https://doi.org/" + row.doi
    } else reject()
    return row
  }
  // Check both title token overlap and near-identical short unspaced titles.
  // Neither heuristic grants identity, ever.
  function similar(a,b) {
    const words = s => s.toLowerCase().replace(/[\s.,:;!?()_-]+/g," ").trim()
    const x = words(a), y = words(b)
    if (!x || !y) return false
    if (x === y) return true
    const grams = s => {
      const tokens = s.split(" ")
      if (tokens.length >= 4) return new Set(tokens)
      const output = new Set()
      for (let i=0;i+2<s.length;i++) output.add(s.slice(i,i+3))
      return output
    }
    const p = grams(x), q = grams(y)
    let overlap = 0
    for (const word of p) if (q.has(word)) overlap++
    return overlap >= 3 && 2*overlap >= 0.8*(p.size+q.size)
  }
  const groups = []
  for (const row of lines.map(read)) {
    let group = row.doi && groups.find(g=>g.doi===row.doi)
    if (!group) {
      group = {doi:row.doi,rows:[]}
      groups.push(group)
    }
    group.rows.push(row)
  }
  const items = groups.map(group=>{
    const rows = group.rows
    const result = {sources:rows.map(r=>r.provider+" · "+r.id).join("\n")}
    const candidate = {doi:group.doi}
    if (group.doi) result.doi = group.doi
    const conflicts = []
    const ris = ["TY  - GEN"]
    const tags = {title:"TI",journal:"JO",published:"DA"}
    for (const key of fields) {
      const variants = new Set(rows.map(r=>r[key]).filter(v=>v!==undefined && v!==""))
      if (variants.size > 1) conflicts.push(key)
      if (variants.size === 1 && tags[key]) ris.push(tags[key]+"  - "+[...variants][0])
      if (variants.size === 1 && tags[key]) {
        const value = [...variants][0]
        if (!value.endsWith("…") && value.length <= ({title:2048,journal:512,published:80})[key]) {
          candidate[key === "published" ? "date" : key] = value
        }
      }
      // Names arrive as a single display string. Splitting on commas would
      // fabricate authors; preserve as a note for manual verification.
      if (key==="authors" && variants.size===1) ris.push("N1  - Authors: "+[...variants][0])
    }
    if (group.doi) ris.push("DO  - "+group.doi)
    if (rows.some(r=>r.retracted)) {
      result.retracted = true
      ris.push("N1  - RETRACTION FLAG. Check the publisher before citing.")
    }
    if (conflicts.length) {
      result.conflicts = conflicts.join(", ")
      ris.push("N1  - Verify conflicting fields: "+result.conflicts)
    }
    // No target, author, action, resource or grant travels with the draft.
    // A user chooses a destination in Zotero and confirms a duplicate check.
    if (candidate.doi && candidate.title && !result.retracted && !conflicts.length) {
      result.candidate = JSON.stringify(candidate)
    }
    for (const row of rows) ris.push("UR  - "+row.url)
    result.ris = ris.join("\n")+"\nER  -"
    result.values = rows.map(r=>[r.provider+" · "+r.id,...fields.filter(k=>r[k]!==undefined).map(k=>k+" = "+r[k])].join("\n")).join("\n\n")
    const suggestions = groups.filter(g=>g!==group && rows.some(r=>g.rows.some(other=>similar(r.title,other.title))))
    if (suggestions.length) result.similar = suggestions.map(g=>g.rows[0].provider+" · "+g.rows[0].id).join(", ")
    return result
  })
  return {items}
}
