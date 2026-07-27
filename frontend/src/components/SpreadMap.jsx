import {useEffect,useRef} from 'react'

import * as d3 from 'd3'

function SpreadMap({dnaData}) {
    const svgRef=useRef()

    useEffect(()=>{
        if(!dnaData.graph) return
        const {nodes,edges} = dnaData.graph
        if(!nodes || nodes.length===0) return 

        const width=600
        const height=320

        d3.select(svgRef.current).selectAll("*").remove()

        const svg=d3.select(svgRef.current)
            .attr('width','100%')
            .attr('viewbox',`0 0 ${width} ${height}`)

        svg.append('defs').append('marker')
            .attr('id','arrow')
            .attr('viewBox','0 -5 10 10') 
            // idi like mana main svg lo oka mini svg laga since, arrow ki kuda coordinates kavali ga to know how to draw itself..
            .attr("refX", 18)
            .attr("refY", 0)
            .attr("markerWidth", 5)
            .attr("markerHeight", 5)
            .attr("orient", "auto")
            .attr("markerUnits", "strokeWidth")
            .append("path")
            .attr("d", "M0,-5L10,0L0,5Z")
            .attr("fill", "#dc2626")
            
  
        

        const links=edges.map(e=>({
            source:e.from , target:e.to
        }))

        const simulation=d3.forceSimulation(nodes)
            .force('link',d3.forceLink(links).id(d3=>d3.id).distance(130))
            .force('charge',d3.forceManyBody().strength(-350))
            .force('center',d3.forceCenter(width/2,height/2))

        const link=svg
            .append('g')
            // ee group just maintains all the specific or particular things as grp anthe..not creates anything..like lines (edges) ki oka grp..circles ki oka group just to put them organized..

            .selectAll('line')
            .data(links)
            .join('line')
            .attr('stroke','#dc2626')
            .attr('stroke-width',2.5)
            .attr('stroke-opacity',0.4)
            .attr('marker-end','url(#arrow)')

        const node=svg
            .append('g')
            .selectAll('circle')
            .data(nodes)
            .join('circle')
            .attr('r',d=>d.is_origin ? 18 : 12)
            .attr('fill',d=>d.is_origin ? '#f59e0b' : '#dc2626')
            .attr('stroke-width',2)

        const label= svg
            .append('g')
            .selectAll('text')
            .data(nodes)
            .join('text')
            .text(d=>d.domain?.replace('www.','').split('.')[0])
            .attr('font-size', '10px')
            .attr('fill', '#6b7280')
            .attr('text-anchor', 'middle')
            .attr('dy', '30px')


        simulation.on('tick',()=>{
            link
                .attr('x1',d=>d.source.x).attr('y1',d=>d.source.y)
                .attr('x2',d=>d.target.x).attr('y2',d=>d.target.y)
                // looks something like this..= 
                // (x1,y1) --------------- (x2,y2) 

            node.attr('cx',d=>d.x).attr('cy',d=>d.y)
            label.attr('x',d=>d.x).attr('y',d=>d.y)
        })   
    },[dnaData])

    return(
        <div className="bg-white rounded-2xl border border-gray-200 border-t-4 border-t-amber-400 shadow-sm p-6">
            <p className="text-gray-900 font-semibold mb-1">🧬 Source DNA — Spread Map</p>
            <p className="text-gray-400 text-xs mb-4">
                Origin: <span className="text-amber-500 font-medium">
                    {dnaData?.origin?.source || dnaData?.origin?.domain}
                </span> · {dnaData?.total_sources} sources tracked
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-xl overflow-hidden mb-4">
                <svg ref={svgRef} style={{ width: '100%', minHeight: '320px' }} />
            </div>

            <div>
                <p className="text-gray-400 text-xs mb-2">Spread order:</p>
                <div className="flex flex-wrap gap-2">
                    {dnaData?.spread_path?.slice(0, 8).map((domain, i) => (
                        <span key={i} className="flex items-center gap-1 text-xs bg-gray-100 border border-gray-200 text-gray-600 px-2 py-1 rounded-full">
                            <span className="text-red-600 font-bold">{i + 1}</span>
                            {domain.replace('www.', '')}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    )
    
}

export default SpreadMap