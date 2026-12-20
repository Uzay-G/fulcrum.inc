/**
 * Fulcrum Figures - Minimal Chart.js theming
 *
 * Usage in markdown/HTML:
 *
 * <figure class="chart" data-type="bar|line">
 *   <script type="application/json">
 *     {
 *       "labels": ["A", "B"],
 *       "yLabel": "Accuracy",
 *       "yFormat": "percent|decimal|number",
 *       "yMin": 0,
 *       "yMax": 100,
 *       "legend": true,
 *       "datasets": [{
 *         "label": "Series",
 *         "data": [10, 20],
 *         "fill": [true, false],
 *         "style": "solid|dashed|dotted|gray"
 *       }]
 *     }
 *   </script>
 *   <figcaption>Caption here</figcaption>
 * </figure>
 */

(function() {
  'use strict';

  const THEME = {
    background: '#ded5bd',
    black: '#333',
    gray: '#777',
    lightGray: '#aaa',
    font: '"Iosevka", monospace'
  };

  // Art-deco series palette (brightened), picked for the beige background:
  // teal, wine, bronze, slate blue, plum.
  const PALETTE = ['#1a6e77', '#8e3b46', '#a8822f', '#48648f', '#7a5d88'];

  function createHashPattern(color) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const size = 10;
    canvas.width = size;
    canvas.height = size;

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.lineTo(size, 0);
    ctx.stroke();

    return ctx.createPattern(canvas, 'repeat');
  }

  // Light step of the series hue for 'tint' fills: the interior drops to
  // ~30% ink while the border keeps the full color, so a tinted segment
  // reads between 'hashed' and an outline-only fill.
  function tintColor(color) {
    const n = parseInt(color.replace('#', ''), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, 0.3)`;
  }

  function registerErrorBarPlugin() {
    if (typeof Chart === 'undefined' || window.__FulcrumErrorBarsRegistered) return;
    window.__FulcrumErrorBarsRegistered = true;

    Chart.register({
      id: 'fulcrumErrorBars',
      afterDatasetsDraw(chart) {
        const { ctx, scales } = chart;
        const yScale = scales.y;
        if (!yScale) return;

        ctx.save();
        const area = chart.chartArea;
        // Pad the clip horizontally so error-bar caps on the first/last points
        // (which sit at the chart edges) aren't cut in half. Vertical clipping
        // (top/bottom) is preserved so bars exceeding the axis still clip.
        const capPad = 8;
        ctx.beginPath();
        ctx.rect(area.left - capPad, area.top, area.right - area.left + 2 * capPad, area.bottom - area.top);
        ctx.clip();
        ctx.lineWidth = 1.5;

        chart.data.datasets.forEach((dataset, datasetIndex) => {
          // Symmetric errors via "error"; asymmetric via "errorLow"/"errorHigh"
          // (distances below/above the value, e.g. Jeffreys credible intervals).
          const hasAsym = Array.isArray(dataset.errorLow) || Array.isArray(dataset.errorHigh);
          if (!Array.isArray(dataset.error) && !hasAsym) return;
          const meta = chart.getDatasetMeta(datasetIndex);
          if (meta.hidden) return;
          ctx.strokeStyle = chart.config.type === 'bar' ? THEME.black : (dataset.borderColor || THEME.black);

          meta.data.forEach((element, index) => {
            const errLo = hasAsym
              ? Number((dataset.errorLow || [])[index] ?? 0)
              : Number(dataset.error[index]);
            const errHi = hasAsym
              ? Number((dataset.errorHigh || [])[index] ?? 0)
              : Number(dataset.error[index]);
            const value = Number(dataset.data[index]);
            if (!Number.isFinite(value)) return;
            const lo = Number.isFinite(errLo) ? Math.max(errLo, 0) : 0;
            const hi = Number.isFinite(errHi) ? Math.max(errHi, 0) : 0;
            if (lo <= 0 && hi <= 0) return;

            const x = element.x;
            const yTop = yScale.getPixelForValue(value + hi);
            const yBottom = yScale.getPixelForValue(value - lo);
            const cap = 5;

            ctx.beginPath();
            ctx.moveTo(x, yTop);
            ctx.lineTo(x, yBottom);
            ctx.moveTo(x - cap, yTop);
            ctx.lineTo(x + cap, yTop);
            ctx.moveTo(x - cap, yBottom);
            ctx.lineTo(x + cap, yBottom);
            ctx.stroke();
          });
        });

        ctx.restore();
      }
    });
  }

  function setChartDefaults() {
    if (typeof Chart === 'undefined') return;

    registerErrorBarPlugin();

    Chart.defaults.font.family = THEME.font;
    Chart.defaults.font.size = 15;
    Chart.defaults.color = THEME.black;

    Chart.defaults.scale.grid.display = false;
    Chart.defaults.scale.border.display = false;

    Chart.defaults.plugins.legend.display = false;
    Chart.defaults.plugins.tooltip.backgroundColor = THEME.black;
    Chart.defaults.plugins.tooltip.titleFont = { family: THEME.font };
    Chart.defaults.plugins.tooltip.bodyFont = { family: THEME.font };
    Chart.defaults.plugins.tooltip.cornerRadius = 0;
    Chart.defaults.plugins.tooltip.padding = 10;

    Chart.defaults.animation.duration = 400;
    Chart.defaults.responsive = true;
    // Charts get a fixed-height wrapper in renderChart; aspect-ratio sizing
    // collapses the plot area on narrow screens once the legend wraps.
    Chart.defaults.maintainAspectRatio = false;
  }

  function tickFormatter(format) {
    if (format === 'percent') return (val) => `${val}%`;
    if (format === 'unit') return (val) => Number(val).toFixed(2);
    if (format === 'labels') return (val, idx, ticks) => ticks[idx] && ticks[idx].label;
    return (val) => `${val}`;
  }

  function logTickFormatter(format) {
    const base = tickFormatter(format);
    return (val) => {
      const exp = Math.log10(val);
      if (Math.abs(exp - Math.round(exp)) > 1e-9) return null;
      if (format === 'number' && val >= 1000) return `${val / 1000}k`;
      return base(val);
    };
  }

  function tooltipFormatter(format) {
    if (format === 'percent') return (val) => `${val}%`;
    if (format === 'unit') return (val) => Number(val).toFixed(3);
    return (val) => `${val}`;
  }

  function lineColor(ds, i) {
    if (ds.color) return ds.color;
    if (ds.style === 'gray') return THEME.gray;
    if (ds.style === 'pale') return THEME.lightGray;
    return PALETTE[i % PALETTE.length];
  }

  function styleBarDatasets(data) {
    data.datasets = (data.datasets || []).map((ds, i) => {
      // "color" may be a single color for the dataset, or an array of per-bar colors.
      if (Array.isArray(ds.color)) {
        const colors = ds.color;
        const fills = Array.isArray(ds.fill) ? ds.fill : colors.map(() => ds.fill);
        const fillFor = (f, c) => {
          if (f === false) return 'transparent';
          if (f === 'hashed') return createHashPattern(c);
          if (f === 'tint') return tintColor(c);
          return c;
        };
        ds.backgroundColor = colors.map((c, j) => fillFor(fills[j], c));
        ds.borderColor = colors;
        ds.borderWidth = 2;
        delete ds.fill;
        delete ds.color;
        return ds;
      }

      const color = ds.color || PALETTE[i % PALETTE.length];
      const hashPattern = createHashPattern(color);

      const getFillStyle = (f) => {
        if (f === false) return 'transparent';
        if (f === 'hashed') return hashPattern;
        if (f === 'tint') return tintColor(color);
        return color;
      };

      if (Array.isArray(ds.fill)) {
        ds.backgroundColor = ds.fill.map(getFillStyle);
      } else {
        ds.backgroundColor = getFillStyle(ds.fill);
      }
      ds.borderColor = color;
      ds.borderWidth = 2;
      delete ds.fill;
      delete ds.color;
      return ds;
    });
  }

  function styleLineDatasets(data) {
    data.datasets = (data.datasets || []).map((ds, i) => {
      const color = lineColor(ds, i);
      ds.borderColor = color;
      ds.backgroundColor = THEME.background;
      ds.borderWidth = ds.borderWidth ?? 2.5;
      ds.borderDash = ds.style === 'dashed' ? [7, 5] : [];
      ds.pointStyle = 'circle';
      ds.pointRadius = ds.pointRadius ?? 3.5;
      ds.pointHoverRadius = ds.pointHoverRadius ?? 5;
      ds.pointBorderColor = color;
      ds.pointBackgroundColor = color;
      ds.tension = ds.tension ?? 0.15;
      delete ds.style;
      delete ds.color;
      return ds;
    });
  }

  function buildOptions(type, spec) {
    const yFormat = spec.yFormat || (type === 'bar' ? 'percent' : 'number');
    const tooltipFormat = spec.tooltipFormat || yFormat;
    const y = {
      type: spec.yType || 'linear',
      grid: { display: false },
      border: { display: true, color: THEME.black },
      title: spec.yLabel ? { display: true, text: spec.yLabel } : undefined,
      ticks: { callback: tickFormatter(yFormat) }
    };
    if (spec.yMin !== undefined) y.min = spec.yMin;
    if (spec.yMax !== undefined) y.max = spec.yMax;
    if (spec.yStep !== undefined) y.ticks.stepSize = spec.yStep;
    if (spec.beginAtZero !== false && y.type !== 'logarithmic') y.beginAtZero = true;
    if (y.type === 'logarithmic') {
      y.ticks.callback = logTickFormatter(yFormat);
      y.ticks.autoSkip = false;
    }

    const x = {
      grid: { display: false },
      border: { display: true, color: THEME.black },
      title: spec.xLabel ? { display: true, text: spec.xLabel } : undefined
    };
    // For one-category-per-bar layouts (group names on a middle slot, blank
    // spacers elsewhere) autoSkip must be off, or it drops the named ticks.
    if (spec.xAutoSkip === false) x.ticks = { autoSkip: false };
    // Stacked bars: segments pile up within each category (nested-outcome
    // funnels, part-to-whole shares).
    if (spec.stacked) {
      x.stacked = true;
      y.stacked = true;
    }
    // Dense-grid curves (a few named ticks among many blank categories) trip
    // Chart.js's auto-rotation, which sizes rotation off every category slot.
    if (spec.xMaxRotation !== undefined) {
      x.ticks = { ...x.ticks, maxRotation: spec.xMaxRotation };
    }

    // "legendItems" replaces the dataset-derived legend with a hand-written
    // key: [{label, color, fill}] — lets one entry per axis of variation
    // stand in for a full model x style cross (e.g. two colors + solid vs
    // hashed). Swatches are squares (patterns need height); clicks are
    // inert since items no longer map one-to-one onto datasets.
    const legendLabels = {
      boxWidth: 24,
      boxHeight: 2,
      usePointStyle: type === 'line',
      padding: 16
    };
    const legend = {
      display: spec.legend === true,
      position: 'bottom',
      labels: legendLabels
    };
    if (Array.isArray(spec.legendItems)) {
      // Two swatch modes: square (any item carries a fill key — patterns
      // need height) or line (24x2 boxes; item.dash renders a dashed swatch).
      const hasFill = spec.legendItems.some((item) => 'fill' in item);
      if (hasFill) {
        legendLabels.boxWidth = 14;
        legendLabels.boxHeight = 14;
      } else {
        legendLabels.usePointStyle = false;
      }
      legendLabels.generateLabels = () => spec.legendItems.map((item) => {
        const color = item.color || THEME.gray;
        // fill mirrors bar-fill semantics: false = outline, 'hashed',
        // 'tint', solid.
        const fill = item.fill === 'hashed' ? createHashPattern(color)
          : item.fill === 'tint' ? tintColor(color)
          : item.fill === false || item.dash ? 'transparent'
          : color;
        return {
          text: item.label,
          fillStyle: fill,
          strokeStyle: color,
          lineDash: item.dash ? [5, 3] : [],
          // 3px stroke on the 2px-high box merges its two dashed borders
          // into one clean dashed line swatch.
          lineWidth: item.dash ? 3 : hasFill ? 2 : 0
        };
      });
      legend.onClick = () => {};
    }

    return {
      scales: { x, y },
      plugins: {
        legend,
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const label = ctx.dataset.label ? `${ctx.dataset.label}: ` : '';
              return label + tooltipFormatter(tooltipFormat)(ctx.parsed.y);
            }
          }
        }
      },
      barPercentage: spec.barPercentage || 0.9,
      categoryPercentage: spec.categoryPercentage || 0.5
    };
  }

  function renderChart(figure) {
    const type = figure.dataset.type || 'bar';
    const jsonScript = figure.querySelector('script[type="application/json"]');

    if (!jsonScript) return;

    let spec;
    try {
      spec = JSON.parse(jsonScript.textContent);
    } catch (e) {
      console.error('Invalid chart JSON:', e);
      return;
    }

    const data = {
      labels: spec.labels || [],
      datasets: spec.datasets || []
    };

    if (type === 'line') styleLineDatasets(data);
    else styleBarDatasets(data);

    const canvas = document.createElement('canvas');
    const wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    wrapper.style.height = spec.maxHeight || (type === 'line' ? '340px' : '300px');
    wrapper.appendChild(canvas);
    jsonScript.parentNode.insertBefore(wrapper, jsonScript);
    jsonScript.style.display = 'none';

    new Chart(canvas, { type, data, options: buildOptions(type, spec) });
    figure.classList.add('chart-rendered');
  }

  function init() {
    setChartDefaults();
    document.querySelectorAll('figure.chart:not(.chart-rendered)').forEach(renderChart);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.FulcrumFigures = { init, render: renderChart, theme: THEME };
})();
