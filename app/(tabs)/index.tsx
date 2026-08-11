"use client";
import { AppHeader } from "@/components/app-header";
import { ProductCard } from "@/components/product-card";
import { ProductCardSkeleton } from "@/components/product-card-skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productsSlice";
import { clearViewHistory } from "@/store/slices/viewHistorySlice";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;
const COL_GAP = 12;
const H_MARGIN = 16;

const slide1 = require("../../assets/images/banner1.png");
const slide2 = require("../../assets/images/banner2.png");
const slide3 = require("../../assets/images/banner3.png");

const HERO_SLIDES = [
  slide1,
  slide2,
  slide3,
];

const GREETINGS = ["Good Morning", "Good Afternoon", "Good Evening"];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return GREETINGS[0];
  if (h < 18) return GREETINGS[1];
  return GREETINGS[2];
}

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { products, loading, error } = useAppSelector((s) => s.products);
  const viewHistory = useAppSelector((s) => s.viewHistory.items);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadProducts = useCallback(
    () => dispatch(fetchProducts({ page: 1 })),
    [dispatch],
  );

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    const t = setInterval(() => {
      setCurrentSlide((p) => (p + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  }, [loadProducts]);

  const allCategories = useMemo(() => {
    if (!products) return ["All"];
    const cats = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean)),
    ) as string[];
    return ["All", ...cats];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    let r = products;
    if (activeFilter !== "All")
      r = r.filter((p) => p.category === activeFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      r = r.filter(
        (p: any) =>
          (
            p.name || p.title || p.product_name || ""
          )
            .toString()
            .toLowerCase()
            .includes(q),
      );
    }
    return r;
  }, [products, activeFilter, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;
  const showFiltered = activeFilter !== "All" || isSearching;
  const displayName = user?.first_name || user?.username || "Gamer";

  const renderSkeleton = () => (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AppHeader showSearch />
      <View style={styles.skelPad}>
        <View style={[styles.skelBar, { height: 180, marginTop: 8 }]} />
        <View style={styles.productGrid}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={{ width: CARD_WIDTH }}>
              <ProductCardSkeleton />
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );

  if (loading && (!products || products.length === 0)) {
    return renderSkeleton();
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AppHeader
        showSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categories={allCategories}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="rgb(11, 119, 176)"
          />
        }
      >
        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>
            {getGreeting()}, {displayName}
          </Text>
          <Text style={styles.headerSub}>Ready to upgrade?</Text>
        </View>

        {/* Banner */}
        <View style={styles.bannerWrap}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.push("/(tabs)/explore" as any)}
          >
            <Image
              source={HERO_SLIDES[currentSlide]}
              style={styles.bannerImg}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
          </TouchableOpacity>
        </View>

        {/* Error state */}
        {error && (
          <View style={styles.errorBox}>
            <Ionicons name="cloud-offline-outline" size={18} color="#d32f2f" />
            <Text style={styles.errorText}>Could not load products</Text>
            <TouchableOpacity onPress={loadProducts}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Perks strip */}
        <View style={styles.perksStrip}>
          <View style={styles.perkItem}>
            <Ionicons name="flash-outline" size={20} color="rgb(11, 119, 176)" />
            <View>
              <Text style={styles.perkTitle}>Fast Delivery</Text>
              <Text style={styles.perkSub}>Nationwide</Text>
            </View>
          </View>
          <View style={styles.perkDivider} />
          <View style={styles.perkItem}>
            <Ionicons name="shield-checkmark-outline" size={20} color="rgb(29, 178, 192)" />
            <View>
              <Text style={styles.perkTitle}>Secure Payments</Text>
              <Text style={styles.perkSub}>Swish & Visa</Text>
            </View>
          </View>
          <View style={styles.perkDivider} />
          <View style={styles.perkItem}>
            <Ionicons name="headset-outline" size={20} color="rgb(11, 119, 176)" />
            <View>
              <Text style={styles.perkTitle}>24/7 Support</Text>
              <Text style={styles.perkSub}>Always online</Text>
            </View>
          </View>
        </View>

        {/* Products */}
        {showFiltered ? (
          <View style={styles.section}>
            <View style={styles.sectionHdr}>
              <Text style={styles.sectionTitle}>
                {isSearching ? `“${searchQuery}”` : activeFilter}
              </Text>
              {filteredProducts.length > 0 && (
                <Text style={styles.countLabel}>
                  {filteredProducts.length}
                </Text>
              )}
            </View>
            {filteredProducts.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={40} color="#D1D5DB" />
                <Text style={styles.emptyTitle}>Nothing here</Text>
                <Text style={styles.emptyDesc}>
                  {isSearching
                    ? "Try a different search term."
                    : "No products in this category yet."}
                </Text>
              </View>
            ) : (
              <View style={styles.productGrid}>
                {filteredProducts.map((p: any) => (
                  <View key={p.id} style={{ width: CARD_WIDTH }}>
                    <ProductCard product={p} />
                  </View>
                ))}
              </View>
            )}
          </View>
          ) : (
            <>
              <TouchableOpacity
                style={styles.buildBtn}
                onPress={() => router.push("/custom-pc")}
                activeOpacity={0.85}
              >
                <Image
                  source={require("../../assets/images/Build-pc.png")}
                  style={styles.buildBtnImg}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                />
              </TouchableOpacity>

              {viewHistory.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHdr}>
                    <View style={styles.sectionTitleWrap}>
                      <View style={[styles.sectionAccent, { backgroundColor: "rgb(11, 119, 176)" }]} />
                      <Text style={styles.sectionTitle}>Recently Viewed</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => dispatch(clearViewHistory())}
                    >
                      <Text style={styles.clearBtn}>Clear</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.historyScroll}
                  >
                    {viewHistory.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.historyCard}
                        onPress={() => router.push(`/product/${item.id}` as any)}
                        activeOpacity={0.7}
                      >
                        {item.image ? (
                          <Image
                            source={{ uri: item.image }}
                            style={styles.historyImg}
                            contentFit="cover"
                            cachePolicy="memory-disk"
                            recyclingKey={`history-${item.id}`}
                          />
                        ) : (
                          <View style={styles.historyImgPlaceholder}>
                            <Ionicons
                              name="image-outline"
                              size={22}
                              color="#D1D5DB"
                            />
                          </View>
                        )}
                        <View style={{ padding: 8 }}>
                          <Text style={styles.historyName} numberOfLines={2}>
                            {item.name}
                          </Text>
                          <Text style={styles.historyPrice}>
                            K{item.price.toLocaleString()}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Category carousels — curated, max 3 */}
              {products &&
                allCategories
                  .filter((c) => c !== "All")
                  .slice(0, 3)
                  .map((cat, i) => {
                    const prods = products.filter((p) => p.category === cat);
                    if (prods.length === 0) return null;
                    const accentColor =
                      i % 2 === 0 ? "rgb(29, 178, 192)" : "rgb(11, 119, 176)";
                    return (
                      <View key={cat} style={styles.catSection}>
                        {i > 0 && <View style={styles.catDivider} />}
                        <View style={styles.sectionHdr}>
                          <View style={styles.sectionTitleWrap}>
                            <View style={[styles.sectionAccent, { backgroundColor: accentColor }]} />
                            <Text style={styles.sectionTitle}>{cat}</Text>
                          </View>
                          <TouchableOpacity
                            onPress={() =>
                              router.push(
                                `/explore?category=${encodeURIComponent(cat)}` as any,
                              )
                            }
                          >
                            <Text style={styles.seeAll}>See all</Text>
                          </TouchableOpacity>
                        </View>
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.carouselScroll}
                        >
                          {prods.map((p: any) => (
                            <View key={p.id} style={styles.carouselCard}>
                              <ProductCard product={p} />
                            </View>
                          ))}
                        </ScrollView>
                      </View>
                    );
                  })}
            </>
          )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollView: { flex: 1 },

  /* Skeleton */
  skelPad: { flex: 1, padding: 16, gap: 16 },
  skelBar: { height: 44, backgroundColor: "#F5F7FA", borderRadius: 10 },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: COL_GAP,
  },

  greetingSection: {
    paddingHorizontal: H_MARGIN,
    paddingTop: 4,
    paddingBottom: 8,
  },
  greeting: { fontSize: 17, fontWeight: "700", color: "#111827", letterSpacing: -0.3 },
  headerSub: { fontSize: 13, color: "#6B7280", marginTop: 1 },

  /* Banner */
  bannerWrap: { marginBottom: 20 },
  bannerImg: {
    width: "100%",
    height: 220,
  },

  /* Error */
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: H_MARGIN,
    marginBottom: 12,
    padding: 12,
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
  },
  errorText: { fontSize: 13, color: "#DC2626", flex: 1 },
  retryText: { fontSize: 13, fontWeight: "700", color: "rgb(11, 119, 176)" },

  /* Perks strip */
  perksStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: H_MARGIN,
    marginBottom: 20,
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: "#F5FAFB",
    borderRadius: 12,
  },
  perkItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  perkTitle: { fontSize: 11, fontWeight: "700", color: "#111827" },
  perkSub: { fontSize: 10, color: "#6B7280", marginTop: 1 },
  perkDivider: { width: 1, height: 28, backgroundColor: "#E2E8F0" },

  /* Build PC CTA */
  buildBtn: {
    position: "relative",
    marginBottom: 20,
    borderRadius: 0,
    overflow: "hidden",
  },
  buildBtnImg: {
    width: "100%",
    aspectRatio: 612 / 408,
  },

  /* Section common */
  section: { marginBottom: 24, paddingHorizontal: H_MARGIN },
  sectionHdr: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionAccent: {
    width: 4,
    height: 18,
    borderRadius: 2,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#111827" },
  countLabel: { fontSize: 13, color: "#9CA3AF" },
  seeAll: { fontSize: 13, fontWeight: "600", color: "rgb(29, 178, 192)" },
  clearBtn: { fontSize: 13, color: "rgb(11, 119, 176)", fontWeight: "600" },

  /* Empty state */
  emptyState: { alignItems: "center", paddingVertical: 48 },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: "#9CA3AF", marginTop: 8 },
  emptyDesc: { fontSize: 13, color: "#D1D5DB", marginTop: 4, textAlign: "center" },

  /* Recently viewed */
  historyScroll: { gap: 10, paddingRight: H_MARGIN },
  historyCard: {
    width: 130,
    backgroundColor: "#F5F7FA",
    borderRadius: 10,
    overflow: "hidden",
  },
  historyImg: { width: "100%", height: 110, backgroundColor: "#F5F7FA" },
  historyImgPlaceholder: {
    width: "100%",
    height: 110,
    backgroundColor: "#F5F7FA",
    alignItems: "center",
    justifyContent: "center",
  },
  historyName: { fontSize: 12, fontWeight: "500", color: "#111827" },
  historyPrice: { fontSize: 13, fontWeight: "700", color: "#111827", marginTop: 2 },

  /* Category sections */
  catSection: { marginBottom: 24 },
  catDivider: {
    height: 1,
    backgroundColor: "#EEF2F6",
    marginHorizontal: H_MARGIN,
    marginBottom: 24,
  },
  carouselScroll: { paddingHorizontal: 12, gap: 10 },
  carouselCard: { width: CARD_WIDTH },
});
