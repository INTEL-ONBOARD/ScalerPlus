let lines = [
    {id: 1, name: "line1-1", branch: 1, agent: "soora pappa"},
    {id: 2, name: "line1-2", branch: 1, agent: "jim pappa"},
    {id: 3, name: "line1-3", branch: 1, agent: "weda pappa"},
    {id: 4, name: "line2-1", branch: 2, agent: "soora pappa"},
    {id: 5, name: "line2-2", branch: 2, agent: "jim pappa"},
    {id: 6, name: "line2-3", branch: 2, agent: "weda pappa"},
    {id: 7, name: "line3-1", branch: 3, agent: "soora pappa"},
    {id: 8, name: "line3-2", branch: 3, agent: "jim pappa"},
    {id: 9, name: "line3-3", branch: 3, agent: "weda pappa"},
];

export function getAllLines(){
    return Promise.resolve(lines);
}

export function getLineById(id){
    return Promise.resolve(lines.find(line => line.id === id));
}

export function getLinesByBranch(branch){
    return Promise.resolve(lines.filter(line => line.branch === branch));
}

export function addLine(line){
    lines.push(line);
    return Promise.resolve(line);
}

export function updateLine(id, updatedLine){
    let index = lines.findIndex(line => line.id === id);
    if(index !== -1){
        lines[index] = {...lines[index], ...updatedLine};
        return Promise.resolve(lines[index]);
    }
    return Promise.resolve(null);
}

export function deleteLine(id){
    let index = lines.findIndex(line => line.id === id);
    if(index !== -1){
        let deletedLine = lines.splice(index, 1)[0];
        return Promise.resolve(deletedLine);
    }
    return Promise.resolve(null);
}