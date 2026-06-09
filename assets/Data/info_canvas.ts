// auto-generated — import 即用
// import info_canvas from './info_canvas';
// info_canvas[id].字段名

export interface info_canvas {
  /** @required */
  id: number;
  name: string;
  layerIndex: number;
  muteCanvas: number[];
}

const _data: Record<string, info_canvas> = {
  "0": {
    "id": 0,
    "name": "SceneLayer",
    "layerIndex": 0,
    "muteCanvas": []
  },
  "1": {
    "id": 1,
    "name": "HUDLayer",
    "layerIndex": 100,
    "muteCanvas": []
  },
  "2": {
    "id": 2,
    "name": "PanelLayer",
    "layerIndex": 200,
    "muteCanvas": []
  },
  "3": {
    "id": 3,
    "name": "DialogLayer",
    "layerIndex": 300,
    "muteCanvas": []
  },
  "4": {
    "id": 4,
    "name": "LoadingLayer",
    "layerIndex": 500,
    "muteCanvas": [
      0,
      1,
      2,
      3
    ]
  }
};
export default _data;
