import React, { useState } from "react";
import * as d3 from "d3";

// Define a separate Text component for rendering the labels
const LeafText = ({ node, totalValue }) => {
    const percentage = ((node.value / totalValue) * 100).toFixed(1) + "%";
    
    return (
        <g style={{ pointerEvents: "none" }}>
            <text
                x={5}
                y={15}
                fontSize="11px"
                fontWeight="bold"
                fill="white"
            >
                {`${node.data.attr || ""}: ${node.data.name}`}
            </text>
            <text
                x={5}
                y={28}
                fontSize="10px"
                fill="white"
            >
                {percentage}
            </text>
        </g>
    );
};

const ParentLabel = ({ node }) => {
    const width = node.x1 - node.x0;
    const height = node.y1 - node.y0;

    if (width < 30 || height < 30) return null;

    const isVertical = height > width * 1.5;

    return (
        <text
            x={width / 2}
            y={height / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={Math.min(width, height) / 5 + 10}
            fontWeight="bold"
            fill="black"
            style={{ 
                opacity: 0.1, 
                pointerEvents: "none",
                textTransform: "uppercase"
            }}
            transform={isVertical ? `rotate(-90, ${width / 2}, ${height / 2})` : ""}
        >
            {node.data.name}
        </text>
    );
};

export function TreeMap(props) {
    const { margin, svg_width, svg_height, tree, selectedCell, setSelectedCell } = props;
    const [hoveredNode, setHoveredNode] = useState(null);

    if (!tree || !tree.children || tree.children.length === 0) return null;

    const innerWidth = svg_width - margin.left - margin.right;
    const innerHeight = svg_height - margin.top - margin.bottom;

    const root = d3.hierarchy(tree)
        .sum(d => d.value)
        .sort((a, b) => b.value - a.value);

    // Task: Enable padding to reveal the 3-level hierarchy visually
    const treemapLayout = d3.treemap()
        .size([innerWidth, innerHeight])
        .paddingOuter(2) // Outer padding for all groups
        .paddingTop(d => (d.depth > 0 && d.depth < 3 ? 18 : 0)) // Header space for labels if not leaf
        .paddingInner(1)
        .round(false);

    treemapLayout(root);

    const color = d3.scaleOrdinal(d3.schemeDark2);

    return (
        <svg 
            viewBox={`0 0 ${svg_width} ${svg_height}`}
            preserveAspectRatio="xMidYMid meet"
            style={{ width: "100%", height: "100%", fontFamily: "sans-serif" }}
        >
            <g transform={`translate(${margin.left}, ${margin.top})`}>
                {/* Background */}
                <rect 
                    width={innerWidth}
                    height={innerHeight}
                    fill="#f8f9fa"
                />

                {/* Internal Nodes (Levels 1 & 2) */}
                {root.descendants().filter(d => d.depth > 0 && d.depth < 3 && d.children).map((node, i) => (
                    <g key={`parent-${node.depth}-${i}`} transform={`translate(${node.x0}, ${node.y0})`}>
                        <rect
                            width={node.x1 - node.x0}
                            height={node.y1 - node.y0}
                            fill="#eee"
                            stroke="#ccc"
                            strokeWidth={0.5}
                        />
                        <text
                            x={4}
                            y={13}
                            fontSize="10px"
                            fontWeight="bold"
                            fill="#666"
                            style={{ pointerEvents: "none", textTransform: "capitalize" }}
                        >
                            {`${node.data.attr || ""}: ${node.data.name}`}
                        </text>
                    </g>
                ))}

                {/* Leaf nodes */}
                {root.leaves().map((node, i) => {
                    const isSelected = node.data === selectedCell;
                    const isHovered = node.data === hoveredNode;
                    
                    return (
                        <g key={`leaf-${i}`} transform={`translate(${node.x0}, ${node.y0})`}>
                            <rect
                                width={node.x1 - node.x0}
                                height={node.y1 - node.y0}
                                fill={color(node.parent.data.name)}
                                fillOpacity={isHovered ? 0.85 : 1}
                                stroke="white"
                                strokeWidth={isSelected ? 3 : 0.5}
                                onClick={() => setSelectedCell(node.data)}
                                onMouseEnter={() => setHoveredNode(node.data)}
                                onMouseLeave={() => setHoveredNode(null)}
                                style={{ 
                                    cursor: "pointer",
                                    transition: "fill-opacity 0.2s"
                                }}
                            />
                            <LeafText node={node} totalValue={root.value} />
                        </g>
                    );
                })}

                {/* Watermark Label for Depth 1 only */}
                {root.descendants().filter(d => d.depth === 1).map((node, i) => (
                    <g key={`parent-label-${i}`} transform={`translate(${node.x0}, ${node.y0})`}>
                        <ParentLabel node={node} />
                    </g>
                ))}
            </g>
        </svg>
    );
}
