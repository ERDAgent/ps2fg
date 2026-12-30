/** `game` is the US Dreamcast program, `manual` its printed manual, `guide` a player-written guide. */
export type DataSource = 'game' | 'manual' | 'guide' | 'gameItems.json' | 'Items.xlsx' | 'List.rtf'
export type VerificationStatus = 'verified' | 'conflicting' | 'ambiguous'

export interface SourceEvidence {
  readonly source: DataSource
  readonly locator: string
  readonly value: string
}

export interface DataProvenance {
  readonly verification: VerificationStatus
  readonly evidence: readonly SourceEvidence[]
  readonly notes: readonly string[]
}

export interface ItemProvenance {
  readonly verification: VerificationStatus
  readonly evidence: readonly SourceEvidence[]
  readonly itemNotes: readonly string[]
  readonly recipeNotes: readonly string[]
}

export interface MediaRecord {
  readonly media: string | null
}

/** Fields every catalog entry has. Prices are in gold; null means Mel doesn't trade it. */
export interface CatalogRecord extends MediaRecord {
  readonly effect: string
  readonly buyPrice: number | null
  readonly sellPrice: number | null
  /** Other names people use, so search still finds the entry. */
  readonly aliases?: readonly string[]
}

export interface ItemRecord extends CatalogRecord {
  readonly id: `item-${string}`
  readonly machineId: string
  readonly number: string
  readonly name: string
  readonly level: number
  readonly function: string
  readonly category: string
  /** Percentage of a full health bar restored. Food only. */
  readonly healing: number | null
  readonly mixNote: string | null
  /** Every frame of the item turning once, for ItemSpin. `media` is its first frame. */
  readonly spin: string
  readonly spreadsheetName: string | null
  readonly provenance: ItemProvenance
}

export interface MaterialRecord extends CatalogRecord {
  readonly id: `material-${string}`
  readonly machineId: string
  readonly number: string
  readonly name: string
  readonly type: string
  readonly spreadsheetName: string | null
  readonly rarity: string | null
  readonly provenance: DataProvenance
}

export interface EssenceRecord extends CatalogRecord {
  readonly id: `essence-${string}`
  readonly machineId: string
  readonly number: string
  readonly name: string
  readonly provenance: DataProvenance
}

/** Shop goods that aren't used in fights or as ingredients: mixing texts, presents, catalogs, coupons. */
export interface GoodsRecord extends CatalogRecord {
  readonly id: `goods-${string}`
  readonly machineId: string
  readonly number: string
  readonly name: string
  readonly type: string
  readonly provenance: DataProvenance
}

export type EntityId = ItemRecord['id'] | MaterialRecord['id'] | EssenceRecord['id'] | GoodsRecord['id']
export type IngredientKind = 'item' | 'material' | 'essence'

export interface RecipeIngredient {
  readonly id: EntityId
  readonly kind: IngredientKind
  readonly quantity: number
}

/** What a surprise roll gives: other items from the same category, a food or clothing item, or extra copies. */
export type SurpriseResult = 'swapOne' | 'swapTwo' | 'swapThree' | 'food' | 'clothing' | 'double' | 'triple'

export interface RecipeRecord {
  readonly id: `recipe-${string}`
  readonly resultId: ItemRecord['id']
  readonly ingredients: readonly RecipeIngredient[]
  /** Percent chance that the mix works. */
  readonly success: number
  /** Percent chance that a successful mix gives a surprise instead of the normal result. */
  readonly surprise: { readonly chance: number; readonly results: readonly SurpriseResult[] } | null
  readonly provenance: DataProvenance
}

/** Items the game picks from for surprises and essence cards. */
export type MixPools = Readonly<Record<
  'swapOne' | 'swapTwo' | 'swapThree' | 'food' | 'clothing' | 'surpriseCard' | 'dressUpCard' | 'foodCard',
  readonly ItemRecord['id'][]
>>

/** One line of the original player-made recipe list, kept as a record of where the cookbook started. */
export interface RecipeExtractionRow {
  readonly itemNumber: number
  readonly displayedOrdinal: number
  readonly rawFormula: string
  readonly normalizedRawFormula: string
  readonly locator: string
  readonly occurrence: number
  readonly status: 'resolved' | 'ambiguous'
  readonly recipeId: RecipeRecord['id'] | null
  readonly notes: readonly string[]
}

export interface RecipeExtractionManifest {
  readonly source: 'src/test/fixtures/List.rtf'
  readonly sourceSha256: string
  readonly definition: string
  readonly rows: readonly RecipeExtractionRow[]
}
