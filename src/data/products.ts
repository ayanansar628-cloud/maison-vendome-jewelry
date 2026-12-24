import { Product } from "@/types";
import bruinCatalog from "./bruinCatalog.json";

export const PRODUCTS: Product[] = bruinCatalog as unknown as Product[];
