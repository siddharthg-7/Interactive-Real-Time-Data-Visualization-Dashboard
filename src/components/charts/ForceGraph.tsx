'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface ForceGraphProps {
    data: {
        nodes: Array<{ id: string; name: string; group: string }>;
        links: Array<{ source: string; target: string; value: number }>;
    };
}

export default function ForceGraph({ data }: ForceGraphProps) {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
        if (!svgRef.current || !data.nodes.length) return;

        const width = 600;
        const height = 400;

        // Clear previous content
        d3.select(svgRef.current).selectAll('*').remove();

        const svg = d3
            .select(svgRef.current)
            .attr('width', width)
            .attr('height', height)
            .attr('viewBox', [0, 0, width, height]);

        // Color scale
        const color = d3.scaleOrdinal(d3.schemeCategory10);

        // Create force simulation
        const simulation = d3
            .forceSimulation(data.nodes as any)
            .force(
                'link',
                d3
                    .forceLink(data.links)
                    .id((d: any) => d.id)
                    .distance(100)
            )
            .force('charge', d3.forceManyBody().strength(-300))
            .force('center', d3.forceCenter(width / 2, height / 2));

        // Create links
        const link = svg
            .append('g')
            .selectAll('line')
            .data(data.links)
            .join('line')
            .attr('stroke', 'rgba(255, 255, 255, 0.3)')
            .attr('stroke-width', (d) => Math.sqrt(d.value));

        // Create nodes
        const node = svg
            .append('g')
            .selectAll('circle')
            .data(data.nodes)
            .join('circle')
            .attr('r', 8)
            .attr('fill', (d: any) => color(d.group))
            .call(drag(simulation) as any);

        // Add labels
        const label = svg
            .append('g')
            .selectAll('text')
            .data(data.nodes)
            .join('text')
            .text((d) => d.name)
            .attr('font-size', 10)
            .attr('fill', 'rgba(255, 255, 255, 0.8)')
            .attr('dx', 12)
            .attr('dy', 4);

        // Add tooltip
        node.append('title').text((d) => d.name);

        // Update positions on tick
        simulation.on('tick', () => {
            link
                .attr('x1', (d: any) => d.source.x)
                .attr('y1', (d: any) => d.source.y)
                .attr('x2', (d: any) => d.target.x)
                .attr('y2', (d: any) => d.target.y);

            node.attr('cx', (d: any) => d.x).attr('cy', (d: any) => d.y);

            label.attr('x', (d: any) => d.x).attr('y', (d: any) => d.y);
        });

        // Drag behavior
        function drag(simulation: any) {
            function dragstarted(event: any) {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                event.subject.fx = event.subject.x;
                event.subject.fy = event.subject.y;
            }

            function dragged(event: any) {
                event.subject.fx = event.x;
                event.subject.fy = event.y;
            }

            function dragended(event: any) {
                if (!event.active) simulation.alphaTarget(0);
                event.subject.fx = null;
                event.subject.fy = null;
            }

            return d3.drag().on('start', dragstarted).on('drag', dragged).on('end', dragended);
        }

        return () => {
            simulation.stop();
        };
    }, [data]);

    return (
        <div className="w-full flex justify-center">
            <svg ref={svgRef} className="max-w-full h-auto" />
        </div>
    );
}
