# BusQuest feature index

Frontend paths start in `src/`. See the [backend setup guide](../../BusQuest_Back/API.md) for the endpoints.

| Feature | File and lines | How it works |
| --- | --- | --- |
| Full-screen map | [app/_layout.tsx 3-5](src/app/_layout.tsx#L3-L5)<br>[app/index.tsx 50-68](src/app/index.tsx#L50-L68) | Expo Router hides the header so the map fills the screen. |
| Location permission | [hooks/useLocation.ts 55-62](src/hooks/useLocation.ts#L55-L62) | `expo-location` asks to use the phone’s location while the app is open. |
| Starting view | [app/index.tsx 40-48](src/app/index.tsx#L40-L48)<br>[hooks/useLocation.ts 43-49](src/hooks/useLocation.ts#L43-L49) | The screen waits for a starting point so the map opens directly at the user’s location when available. |
| Location timeout | [hooks/useLocation.ts 64-72](src/hooks/useLocation.ts#L64-L72)<br>[hooks/useLocation.ts 20-25](src/hooks/useLocation.ts#L20-L25) | After permission is granted, the app waits up to 15 seconds and ignores late results. |
| Downtown fallback | [constants/map.ts 11-16](src/constants/map.ts#L11-L16)<br>[hooks/useLocation.ts 27-41](src/hooks/useLocation.ts#L27-L41) | If the location is unavailable or outside Winnipeg, the app opens downtown. A failed button tap keeps the current view and shows an alert. |
| Blue dot | [app/index.tsx 65](src/app/index.tsx#L65) | `react-native-maps` shows the user’s position without moving the camera as they walk. |
| My location | [app/index.tsx 116-132](src/app/index.tsx#L116-L132)<br>[hooks/useLocation.ts 83-88](src/hooks/useLocation.ts#L83-L88)<br>[hooks/useLocation.ts 43-52](src/hooks/useLocation.ts#L43-L52) | Tapping the button requests a fresh position and moves the map there at the starting zoom. |
| Winnipeg limits | [constants/map.ts 4-7](src/constants/map.ts#L4-L7)<br>[utils/map.ts 5-12](src/utils/map.ts#L5-L12) | Two corners define the rectangle used to check whether the user or map center is inside the allowed area. |
| Panning | [app/index.tsx 57-64](src/app/index.tsx#L57-L64)<br>[app/index.tsx 35-38](src/app/index.tsx#L35-L38)<br>[utils/map.ts 14-37](src/utils/map.ts#L14-L37) | Android can stop a pan at the edge. Both platforms check the final position and move it back inside without changing zoom. |
| Zoom settings | [constants/map.ts 11-21](src/constants/map.ts#L11-L21)<br>[constants/map.ts 47-50](src/constants/map.ts#L47-L50) | Selecting a route allows a wider view so the line can fit. Clearing it restores the normal zoom limits. |
| Place labels | [constants/map.ts 23-45](src/constants/map.ts#L23-L45)<br>[app/index.tsx 55](src/app/index.tsx#L55) | Apple Maps keeps selected categories. Google Maps hides business labels. Both leave roads and transit enabled. |
| Transit API | [BusQuest_Back/main/app.py 20-63](../../BusQuest_Back/main/app.py#L20-L63) | FastAPI serves each approved transit file at its own read-only URL. Uvicorn runs the server. |
| Transit file requests | [api/transit.ts 33-61](src/api/transit.ts#L33-L61) | Expo uses the development computer on port 8082 or the configured API address. The client loads JSON or raw text only when requested. |
| Route search | [components/route-picker.tsx 72-96](src/components/route-picker.tsx#L72-L96)<br>[lines 121-139](src/components/route-picker.tsx#L121-L139) | The picker filters the route list by number or name and puts BLUE first. |
| Loading a route | [components/route-picker.tsx 34-70](src/components/route-picker.tsx#L34-L70)<br>[api/transit.ts 63-73](src/api/transit.ts#L63-L73) | A single request loads both directions. Closing the picker cancels the request. |
| Transit data | [BusQuest_Back/main/app.py 66-123](../../BusQuest_Back/main/app.py#L66-L123) | FastAPI sorts the shape points and matches stop codes to original GTFS records so names containing commas stay intact. |
| Trip selection | [BusQuest_Back/utility/createRoutes.py 20-67](../../BusQuest_Back/utility/createRoutes.py#L20-L67) | The import script picks the trip with the most stops in each direction. If trips tie, it keeps the first one. |
| Route line and stops | [app/index.tsx 26-33](src/app/index.tsx#L26-L33)<br>[lines 69-83](src/app/index.tsx#L69-L83) | The map fits the selected path. A polyline connects the points and each stop marker shows its name and code when tapped. |
| Direction controls | [app/index.tsx 15-24](src/app/index.tsx#L15-L24)<br>[lines 85-115](src/app/index.tsx#L85-L115) | Switch selects the other direction locally. Clear removes the route and its stops. |
