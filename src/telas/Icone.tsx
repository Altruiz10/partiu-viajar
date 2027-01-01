import {
  Amphora, BookOpen, Building2, Castle, Church, Crown, Fish, FerrisWheel, Landmark, MapPinned, Mountain, Palette, Sailboat, ShoppingBag,
  ShoppingBasket, Signpost, Sparkles, Store, Telescope, Theater, TreePalm, TreePine, Trees, Trophy, Utensils, Waves, type LucideIcon,
} from 'lucide-react'
import type { TipoDeLugar } from '../dominio/tipos'

export const ICONES: Record<TipoDeLugar, LucideIcon> = {
  museu: Palette, teatro: Theater, estadio: Trophy, templo: Church, biblioteca: BookOpen, palacio: Crown, forte: Castle, ruina: Amphora,
  monumento: Landmark, praca: MapPinned, ponte: Signpost, edificio: Building2, bairro: Store, cemiterio: TreePine, praia: TreePalm,
  cachoeira: Waves, montanha: Mountain, ilha: Sailboat, lago: Waves, parque: Trees, mirante: Telescope, aquarioZoo: Fish,
  diversao: FerrisWheel, restaurante: Utensils, mercado: ShoppingBasket, loja: ShoppingBag, atracao: Sparkles,
}

export const Marca = () => (
  <svg className="marca" viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M58 8 6 30l19 7 6 21z" /><path fill="currentColor" opacity=".45" d="m25 37 33-29-27 50z" /></svg>
)
