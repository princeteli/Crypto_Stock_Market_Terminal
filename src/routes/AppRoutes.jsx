import { createBrowserRouter, RouterProvider } from "react-router";
import AuthLayout from "../layout/AuthLayout";
import MainLayout from "../layout/MainLayout";
import RootProviders from "../store/RootProviders";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
  },
  {
    path: "/terminal",
    element: <MainLayout />,
  },
  {
    path: "/auth",
    element: <AuthLayout />,
  },
]);

const AppRoutes = () => (
  <RootProviders>
    <RouterProvider router={router} />
  </RootProviders>
);

export default AppRoutes;
