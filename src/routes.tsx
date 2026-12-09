import type { RouteObject } from "react-router";
import App from "./App";
import Notices from "./pages/Notices";
import News from "./pages/News";
import Home from "./pages/Home";
import ResourcePage from "./pages/ResourcePage";
import { resources } from "./lib/config";
import { MonthGrid } from "./pages/MonthGrid";

export const routes: RouteObject[] = [
  {
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "/schedule", element: <ResourcePage def={resources.events} top={(rows, pick) => <MonthGrid rows={rows} onPick={pick} />} /> },
      { path: "/news", element: <News /> },
      { path: "/notices", element: <Notices /> },
      { path: "/tasks", element: <ResourcePage def={resources.tasks} /> },
      { path: "/consultations", element: <ResourcePage def={resources.consultations} /> },
      { path: "/documents", element: <ResourcePage def={resources.documents} /> },
      { path: "/staff", element: <ResourcePage def={resources.staff} /> },
      { path: "*", element: <Home /> },
    ],
  },
];
