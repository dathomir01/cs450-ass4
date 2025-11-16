import React, { Component } from "react";
import * as d3 from "d3";

class InteractiveStreamGraph extends Component {
    componentDidUpdate(){
    const chartData = this.props.csvData;
    console.log("Rendering chart with data:", chartData);
    // Don't render if data is empty
    if (!chartData || chartData.length === 0) {
        return;
    }
    
    // Define the LLM model names to visualize
    const llmModels = ["GPT-4", "Gemini", "PaLM-2", "Claude", "LLaMA-3.1"];
    const colors = { "GPT-4": "#e41a1c", "Gemini": "#377eb8", "PaLM-2": "#4daf4a", "Claude": "#984ea3", "LLaMA-3.1": "#ff7f00" };

    // Write the D3.js code to create the interactive streamgraph visualization here
    
    const maxSum = d3.sum([
      d3.max(chartData, d => d["GPT-4"]),
      d3.max(chartData, d => d["Gemini"]),
      d3.max(chartData, d => d["PaLM-2"]),
      d3.max(chartData, d => d["Claude"]),
      d3.max(chartData, d => d["LLaMA-3.1"])
    ]);
    var data = chartData;
    var xScale = d3.scaleTime().domain(d3.extent(data, d => d.Date)).range([5, 485]);
    //console.log("X scale domain:", xScale.domain());
    //console.log("X scale range:", xScale.range());

    var yScale = d3.scaleLinear().domain([0, maxSum]).range([400, 0]);
    //console.log("Y scale domain:", yScale.domain());
    //console.log("Y scale range:", yScale.range());
    const colorScale = d3.scaleOrdinal().domain(llmModels).range(Object.values(colors));
    //console.log("Color scale domain:", colorScale.domain());
    //console.log("Color scale range:", colorScale.range());

    var stack = d3.stack().keys(llmModels).offset(d3.stackOffsetWiggle);
    var stackedSeries = stack(data);

    var areaGenerator = d3.area().x(d => xScale(d.data.Date)).y0(d => yScale(d[0])).y1(d => yScale(d[1])).curve(d3.curveCardinal);

    d3.select('.streamgraph').selectAll('path').data(stackedSeries).join('path').style('fill', d => colorScale(d.key)).attr('d', d=>areaGenerator(d))
    
    d3.select(".x-axis").attr("transform", "translate(0, 480)").call(d3.axisBottom(xScale).tickFormat(d3.timeFormat("%b")));

    d3.select(".legend").selectAll("rect").data(llmModels).join("rect").attr("y", (d, i) => 350 - i * 30).attr("x", 490).attr("width", 25).attr("height", 25).style("fill", d => colorScale(d));
    d3.select(".legend").selectAll("text").data(llmModels).join("text").attr("y", (d, i) => 370 - i * 30).attr("x", 520).text(d => d);

    // funny tooltip
    const tooltip = d3.select("body").append("div").attr("class", "tooltip").style("position", "absolute").style("background", "white").style("color", "black").style("padding", "18px").style("border-radius", "4px").style("display", "none");
    d3.selectAll("path").on("mouseover mousemove", (event, d) => {     
    d3.select('.streamgraph').selectAll('path')
      .on('mouseover mousemove', (event, series) => {

        tooltip.style('display', 'block').style('left', `${event.clientX + 20}px`).style('top', `${event.clientY - 20}px`);
        tooltip.html('');

        const month = d3.timeFormat('%b');
        const barSvg = tooltip.append('svg').attr('width', 300).attr('height', 160);
        const x = d3.scaleBand().domain(chartData.map(d => month(d.Date))).range([20, 280]).padding(0.15);
        const y = d3.scaleLinear().domain([0, d3.max(chartData, d => +d[series.key]) || 0]).nice().range([140, 20]);

        barSvg.append('g').attr('transform', `translate(0,140)`).call(d3.axisBottom(x));
        barSvg.append('g').attr('transform', `translate(20,0)`).call(d3.axisLeft(y).ticks(5));
        barSvg.selectAll('.bar').data(chartData).join('rect').attr('class', 'bar').attr('x', d => x(month(d.Date))).attr('y', d => y(d[series.key])).attr('width', x.bandwidth()).attr('height', d => 140 - y(d[series.key])).transition().duration(500).attr('fill', colors[series.key]);
      })
      .on('mouseout', () => {
        tooltip.style('display', 'none');
      });
    })

  }

  render() {
    return (
      <svg style={{ width: 600, height: 500 }} className="svg_parent">
        <g className="streamgraph"></g>
        <g className="legend"></g>
        <g className="x-axis"></g>
      </svg>
    );
  }
}

export default InteractiveStreamGraph;
