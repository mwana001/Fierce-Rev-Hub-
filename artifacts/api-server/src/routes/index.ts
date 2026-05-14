import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import categoriesRouter from "./categories";
import cartRouter from "./cart";
import ordersRouter from "./orders";
import aiRouter from "./ai";
import suppliersRouter from "./suppliers";
import testimonialsRouter from "./testimonials";
import newsletterRouter from "./newsletter";
import mpesaRouter from "./mpesa";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(categoriesRouter);
router.use(cartRouter);
router.use(ordersRouter);
router.use(aiRouter);
router.use(suppliersRouter);
router.use(testimonialsRouter);
router.use(newsletterRouter);
router.use(mpesaRouter);

export default router;
