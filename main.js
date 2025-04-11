import './style.css';
import { Map, View } from 'ol';
import LayerGroup from 'ol/layer/Group';
import TileLayer from 'ol/layer/Tile';
import { CartoDB, ImageStatic, TileArcGISRest, TileDebug, TileWMS, XYZ } from 'ol/source';
import OSM from 'ol/source/OSM';
import Attribution from 'ol/control/Attribution.js';
import { defaults } from 'ol/control/defaults';
import ImageLayer from 'ol/layer/Image';

import Link from 'ol/interaction/Link';

// Attribution control
const attributionControl = new Attribution({
  collapsed: true
})

const map = new Map({
  target: 'map',
  controls: defaults({ attribution: false }).extend([attributionControl]), // vypnutie atributu ( v pravo dole autor)
  view: new View({
    center: [0, 0],
    zoom: 2,
    //extent: [12509897.893790679, -4882068.862829849, 17291845.656017784, -968766.0700517595]
  }),
});
map.addInteraction(new Link()) // ostane na súradniciach 

// Base Layers

// OpenStreet Map Standard
const openStreetMapStandard = new TileLayer({
  source: new OSM(),
  visible: true,
  title: "OSMStandard"
})

// OpenStreet Map Humanitarian
const openStreetMapHumanitarian = new TileLayer({
  source: new OSM({
    url: "https://{a-c}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", // humanitarna mapa
  }),
  visible: false,
  title: "OSMHumanitarian"
})

// CartoDB
const cartoDBBaseLayer = new TileLayer({
  source: new XYZ({
    url: "https://{a-c}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attributions: '&copy; <a href="https://www.carto.com/">CARTO</a>',
  }),
  visible: false,
  title: "CartoDarkAll"
})

// Stamen Terrain
const stamenTerrain = new TileLayer({
  source: new XYZ({
    url: 'https://tiles.stadiamaps.com/tiles/stamen_terrain/{z}/{x}/{y}@2x.png',
    attributions: '&copy; <a href="https://stamen.com/" target="_blank">Stamen Design</a>',
    zIndex: 2,
  }),
  visible: false,
  title: "StamenTerrain"
})

// Stamen Toner
const stamenToner = new TileLayer({
  source: new XYZ({
    url: "https://tiles.stadiamaps.com/tiles/stamen_toner/{z}/{x}/{y}@2x.png",
    attributions: "<a href=https://stamen.com/> &copy; Stamen Design</a>"
  }),
  visible: false,
  title: "StamenToner"
})

// Base Layer Group 
const baseLayerGroup = new LayerGroup({
  layers: [
    openStreetMapStandard, openStreetMapHumanitarian, cartoDBBaseLayer, stamenTerrain, stamenToner
  ]
})
map.addLayer(baseLayerGroup)

// Layer Switcher Base Layers
const baseLayerElements = document.querySelectorAll(".sidebar > input[type=radio]")
/*
for (let baseLayerElement of baseLayerElements) {
  baseLayerElement.addEventListener("click", (e) => {
    let baseLayerElementValue = e.target.value

    baseLayerGroup.getLayers().forEach((element, index, array) => {
      let baseLayerName = element.get("title")
      element.setVisible(baseLayerName === baseLayerElementValue)
      console.log(`base layer name: ${baseLayerElementValue}, base layer element value: ${baseLayerElementValue}`);
    })
  })
}
*/
// ALTERNATÍVNA FUNKCIA je lepšia lebo nevypisuje že to porovnáva 5-krát v konzole
baseLayerElements.forEach((baseLayerElement) => {
  baseLayerElement.addEventListener("click", (e) => {
    let baseLayerElementValue = e.target.value;

    baseLayerGroup.getLayers().getArray().forEach((layer) => {
      layer.setVisible(layer.get("title") === baseLayerElementValue);
    });
    console.log(baseLayerGroup.getLayers().getArray());
    console.log(`Base layer switched to: ${baseLayerElementValue}`);
  });
});

// ArcGIS REST API Layer
const tileArcGISLayer = new TileLayer({
  source: new TileArcGISRest({
    url: "https://services.arcgisonline.com/arcgis/rest/services/Reference/World_Boundaries_and_Places/MapServer",
    attributions: "<a href=https://services.arcgisonline.com/arcgis/rest/services/Reference/World_Boundaries_and_Places/MapServer>Esri, HERE, Garmin, (c) OpenStreetMap contributors, and the GIS user community</a>"
  }),
  visible: false,
  title: "TileArcGISLayer"
})

// NOAA WMS Layer 
const NOAAWMSLayer = new TileLayer({
  source: new TileWMS({
    url: "https://maritimeboundaries.noaa.gov/arcgis/services/MaritimeBoundaries/US_Maritime_Limits_Boundaries/MapServer/WMSServer?",
    params: {
      LAYERS: 1,
      FORMAT: "image/png",
      TRANSPARENT: true
    },
    attributions: "<a href=https://nowcoast.noaa.gov/>Developed by NOAA/OCS</a>"
  }),
  visible: false,
  title: "NOAAWMSLayer"
})

// TileDebug dlaždice s označením
const tileDebugLayer = new TileLayer({
  source: new TileDebug(),
  visible: false,
  title: "TileDebugLayer"
})

// Static Image OpenStreetMap
const openStreetMapFragmentStatic = new ImageLayer({
  source: new ImageStatic({
    url: "./data/static_images/mapa_kazach.png",
    imageExtent: [5011328.3124580495, 4993394.078214628, 10017354.823367322, 9988985.090081045],
    attributions: "<a href=https://www.openstreetmap.org/copyright>OpenStreetMap®</a>"
  }),
  visible: false,
  title: "openStreetMapFragmentStatic"
})
map.on("click", (e) => {
  console.log(e.coordinate);

})

// Raster Tile Layer Group
const rasterTailLayerGroup = new LayerGroup({
  layers: [
    tileArcGISLayer, NOAAWMSLayer, tileDebugLayer, openStreetMapFragmentStatic
  ]
})
map.addLayer(rasterTailLayerGroup)

// Raster Layer Switcher
const tileRasterLayerElements = document.querySelectorAll(".sidebar > input[type=checkbox]")
/*
for (let tileRasterLayerElement of tileRasterLayerElements) {
  tileRasterLayerElement.addEventListener("change", (e) => {
    let tileRasterLayerElementValue = e.target.value
    let tileRasterLayer

    rasterTailLayerGroup.getLayers().forEach((element, index, array) => {
      if (tileRasterLayerElementValue === element.get("title")) {
        tileRasterLayer = element
      }
    })
    e.target.checked ? tileRasterLayer.setVisible(true) : tileRasterLayer.setVisible(false)
  })
}
*/

// ALTERNATÍVNA FUNKCIA
tileRasterLayerElements.forEach((tileRasterLayerElement) => {
  tileRasterLayerElement.addEventListener("change", (e) => {
    let tileRasterLayerElementValue = e.target.value;

    // Nájdeme vrstvu podľa názvu
    let tileRasterLayer = rasterTailLayerGroup.getLayers().getArray().find(
      (layer) => layer.get("title") === tileRasterLayerElementValue
    );

    // Ak vrstva existuje, prepni viditeľnosť
    if (tileRasterLayer) {
      tileRasterLayer.setVisible(e.target.checked);
    }
  });
});

