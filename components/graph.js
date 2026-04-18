import { useEffect, useRef } from 'react'; 
import * as d3 from 'd3';
import { getNodes } from '../utils/getNodes';
import { getLinks } from '../utils/getLinks';   
import { drag } from '../utils/drag';

export function Graph(props) {
    const { margin, svg_width, svg_height, data } = props;
    const svgRef = useRef();

    useEffect(() => {
        if (!data) return;

        const nodes = getNodes({ rawData: data });
        const links = getLinks({ rawData: data });

        const width = svg_width - margin.left - margin.right;
        const height = svg_height - margin.top - margin.bottom;

        const lineWidth = d3.scaleLinear()
            .range([2, 6])
            .domain([d3.min(links, d => d.value), d3.max(links, d => d.value)]);

        const radius = d3.scaleLinear()
            .range([10, 50])
            .domain([d3.min(nodes, d => d.value), d3.max(nodes, d => d.value)]);

        const color = d3.scaleOrdinal(d3.schemeCategory10)
            .domain(nodes.map(d => d.name));

        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove(); // Clear previous content

        // Create tooltip div if it doesn't exist
        let tooltip = d3.select("body").select(".graph-tooltip");
        if (tooltip.empty()) {
            tooltip = d3.select("body").append("div")
                .attr("class", "graph-tooltip")
                .style("position", "absolute")
                .style("visibility", "hidden")
                .style("background-color", "white")
                .style("border", "solid")
                .style("border-width", "1px")
                .style("border-radius", "5px")
                .style("padding", "5px")
                .style("pointer-events", "none")
                .style("z-index", "1000");
        }

        const g = svg.append("g")
            .attr("transform", `translate(${margin.left}, ${margin.top})`);

        const simulation = d3.forceSimulation(nodes)
            .force("link", d3.forceLink(links).id(d => d.name).distance(d => 100 / (d.value + 0.1)))
            .force("charge", d3.forceManyBody().strength(-200))
            .force("center", d3.forceCenter(width / 2, height / 2))
            .force("x", d3.forceX(width / 2).strength(0.05))
            .force("y", d3.forceY(height / 2).strength(0.05))
            .force("collide", d3.forceCollide().radius(d => radius(d.value) + 10));

        const link = g.append("g")
            .attr("stroke", "#999")
            .attr("stroke-opacity", 0.6)
            .selectAll("line")
            .data(links)
            .join("line")
            .attr("stroke-width", d => lineWidth(d.value));

        const node = g.append("g")
            .attr("stroke", "#fff")
            .attr("stroke-width", 1.5)
            .selectAll("g")
            .data(nodes)
            .join("g")
            .call(drag(simulation));

        node.append("circle")
            .attr("r", d => radius(d.value))
            .attr("fill", d => color(d.name))
            .on("mouseover", function(event, d) {
                tooltip.style("visibility", "visible")
                    .text(d.name);
                d3.select(this).attr("stroke", "#333").attr("stroke-width", 2);
            })
            .on("mousemove", function(event) {
                tooltip.style("top", (event.pageY - 10) + "px")
                    .style("left", (event.pageX + 10) + "px");
            })
            .on("mouseout", function() {
                tooltip.style("visibility", "hidden");
                d3.select(this).attr("stroke", "#fff").attr("stroke-width", 1.5);
            });

        // Removed node.append("text") to remove names from nodes

        simulation.on("tick", () => {
            link
                .attr("x1", d => d.source.x)
                .attr("y1", d => d.source.y)
                .attr("x2", d => d.target.x)
                .attr("y2", d => d.target.y);

            node.attr("transform", d => `translate(${d.x}, ${d.y})`);
        });

        // Add legend
        const legend = g.append("g")
            .attr("class", "legend")
            .attr("transform", `translate(${width - 100}, 0)`);

        nodes.forEach((d, i) => {
            const legendRow = legend.append("g")
                .attr("transform", `translate(0, ${i * 20})`);

            legendRow.append("circle")
                .attr("r", 6)
                .attr("fill", color(d.name));

            legendRow.append("text")
                .attr("x", 12)
                .attr("y", 4)
                .style("font-size", "10px")
                .style("fill", "black")
                .text(d.name);
        });

        return () => {
            simulation.stop();
            tooltip.remove(); // Clean up tooltip on unmount
        };

    }, [data, svg_width, svg_height, margin]);

    return (
        <svg 
            ref={svgRef}
            viewBox={`0 0 ${svg_width} ${svg_height}`}
            preserveAspectRatio="xMidYMid meet"
            style={{ width: "100%", height: "100%" }}
        />
    );
}
