<?php

namespace App\Http\Controllers\Shopping;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Category;
use App\Models\Attribute;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $langId = $request->query('lang_id', 1);
        $categories = $request->query('categories');
        $category = $request->query('category');
        $sortBy = $request->query('sort_by', 'popular');
        $perPage = $request->query('per_page', 12);
        $search = $request->query('search');
        $priceMin = $request->query('price_min', 0);
        $priceMax = $request->query('price_max', 50000000);

        $query = Product::with(['categories', 'subProducts'])
            ->where('lang_id', $langId)
            ->where('status', 'active');

        if ($categories) {
            $categoryArray = array_map('trim', explode(',', $categories));
            $query->whereHas('categories', function ($q) use ($categoryArray) {
                $q->whereIn('categories.name', $categoryArray)
                    ->orWhereIn('categories.id', array_filter($categoryArray, 'is_numeric'));
            });
        } elseif ($category) {
            $query->whereHas('categories', function ($q) use ($category) {
                $q->where('categories.name', $category);
                if (is_numeric($category)) {
                    $q->orWhere('categories.id', $category);
                }
            });
        }

        if ($search) {
            $query->where('name', 'like', '%' . $search . '%');
        }

        if ($priceMin !== null) {
            $query->where('price', '>=', $priceMin);
        }
        if ($priceMax !== null) {
            $query->where('price', '<=', $priceMax);
        }

        switch ($sortBy) {
            case 'price-low':
                $query->orderBy('price', 'asc');
                break;
            case 'price-high':
                $query->orderBy('price', 'desc');
                break;
            case 'newest':
                $query->orderBy('created_at', 'desc');
                break;
            case 'popular':
            default:
                $query->orderBy('totalview', 'desc');
                break;
        }

        $bindings = $query->getBindings();
        $products = $query->paginate($perPage);
        $transformedProducts = $products->map(function ($product) {
            return $this->transformProduct($product);
        });

        return response()->json([
            'data' => $transformedProducts,
            'current_page' => $products->currentPage(),
            'last_page' => $products->lastPage(),
            'total' => $products->total(),
        ]);
    }

    public function getDualCategoryProducts(Request $request)
    {
        $langId = $request->query('lang_id', 1);
        $perPage = $request->query('per_page', 8);
        $categoryPages = $request->query('category_pages', []);

        $allCategories = Category::where('lang_id', $langId)
            ->where('status', 'active')
            ->orderBy('order', 'asc')
            ->take(8)
            ->get();

        if ($allCategories->count() < 2) {
            return response()->json([
                'data' => [],
                'categories' => [],
                'message' => 'Không đủ danh mục để hiển thị cặp sản phẩm.',
            ], 400);
        }

        $categoryPairs = $allCategories->chunk(2);
        $data = [];

        foreach ($categoryPairs as $pairIndex => $pairCategories) {
            $pairData = [];
            $pairCategoriesData = [];

            foreach ($pairCategories as $category) {
                $page = isset($categoryPages[$category->id]) ? (int) $categoryPages[$category->id] : 1;

                $productsQuery = Product::with(['categories', 'subProducts'])
                    ->where('lang_id', $langId)
                    ->where('status', 'active')
                    ->whereHas('categories', function ($q) use ($category) {
                        $q->where('category_id', $category->id);
                    })
                    ->orderBy('totalview', 'desc');

                $products = $productsQuery->paginate($perPage, ['*'], 'page', $page);

                $pairData[$category->name] = [
                    'products' => $products->map(function ($product) {
                        return $this->transformProduct($product);
                    })->toArray(),
                    'current_page' => $products->currentPage(),
                    'last_page' => $products->lastPage(),
                    'total' => $products->total(),
                ];

                $pairCategoriesData[] = [
                    'id' => $category->id,
                    'name' => $category->name,
                ];
            }

            $data[] = [
                'categories' => $pairCategoriesData,
                'products' => $pairData,
            ];
        }

        return response()->json([
            'data' => $data,
            'total_pairs' => count($categoryPairs),
        ]);
    }

    // Trong ProductController.php
    public function recentlyViewed(Request $request)
    {
        $idsString = $request->query('ids');
        $langId = $request->query('lang_id', 1);

        if (!$idsString) {
            return response()->json(['data' => []]);
        }

        $productIds = array_filter(explode(',', $idsString), 'is_numeric');
        if (empty($productIds)) {
            return response()->json(['data' => []]);
        }

        $products = Product::with(['categories', 'subProducts'])
            ->where('lang_id', $langId)
            ->where('status', 'active')
            ->whereIn('id', $productIds)
            ->get();

        $products = $products->sortBy(function ($product) use ($productIds) {
            return array_search($product->id, $productIds);
        });

        $transformed = $products->map(function ($product) {
            return $this->transformProduct($product);
        });

        return response()->json([
            'data' => $transformed,
        ]);
    }

    private function transformProduct($product)
    {
        $badge = null;
        if ($product->saleprice && $product->price < $product->saleprice) {
            $badge = 'Sale';
        } elseif (now()->diffInDays($product->created_at) <= 7) {
            $badge = 'New';
        } elseif ($product->totalview > 1000) {
            $badge = 'Hot';
        }

        $discount = $product->saleprice && $product->price < $product->saleprice
            ? round((($product->saleprice - $product->price) / $product->saleprice) * 100)
            : null;

        $rating = $product->average_rating; 
        $reviews = $product->total_reviews;

        $hoverImage = $product->subProducts->first()?->image
            ? asset('storage/' . $product->subProducts->first()->image)
            : asset('storage/' . $product->image);

        return [
            'id' => $product->id,
            'name' => $product->name,
            'price' => $product->saleprice,
            'originalPrice' => $product->price,
            'rating' => $rating,
            'url' => $product->url,
            'reviews' => $reviews,
            'image' => $product->image ? asset('storage/' . $product->image) : '/placeholder.svg',
            'hoverImage' => $hoverImage,
            'badge' => $badge,
            'discount' => $discount,
            'category' => $product->categories->first()?->name ?? 'unknown',
        ];
    }

    public function show($slug, Request $request) // Đổi từ $id sang $slug
    {
        $langId = $request->query('lang_id', 1);

        // Tìm sản phẩm theo slug/url
        $product = Product::with([
            'categories',
            'subProducts',
            'approvedReviews'
        ])
            ->where('lang_id', $langId)
            ->where('status', 'active')
            ->where('url', $slug) // Tìm theo URL
            ->firstOrFail(); // Dùng firstOrFail thay vì findOrFail

        $badge = null;
        if ($product->saleprice && $product->price < $product->saleprice) {
            $badge = 'Sale';
        } elseif (now()->diffInDays($product->created_at) <= 7) {
            $badge = 'New';
        } elseif ($product->totalview > 1000) {
            $badge = 'Hot';
        }

        $discount = $product->saleprice && $product->price < $product->saleprice
            ? round((($product->saleprice - $product->price) / $product->saleprice) * 100)
            : null;

        $rating = $product->average_rating;
        $reviews = $product->total_reviews;
        $features = $product->params['features'] ?? [];
        $specifications = $product->params['specifications'] ?? [];
        $ratingDistribution = $product->rating_distribution;

        $images = [$product->image ? asset('storage/' . $product->image) : '/placeholder.svg'];
        $images = array_merge($images, $product->subProducts->map(fn($sub) => asset('storage/' . $sub->image))->toArray());

        $attributesData = json_decode($product->attribute, true);
        $attributeIds = $attributesData['attribute_ids'] ?? [];

        $childAttributes = Attribute::where('lang_id', $langId)
            ->where('status', 'active')
            ->whereIn('id', $attributeIds)
            ->get();

        $parentIds = $childAttributes->pluck('parentid')->filter()->unique()->toArray();

        $parentAttributes = Attribute::where('lang_id', $langId)
            ->where('status', 'active')
            ->whereIn('id', $parentIds)
            ->get()
            ->keyBy('id');

        $groupedAttributes = $childAttributes->groupBy('parentid')->map(function ($children, $parentId) use ($parentAttributes) {
            $parent = $parentId ? ($parentAttributes[$parentId] ?? null) : null;
            return [
                'parent_id' => $parentId ?: null,
                'parent_name' => $parent ? $parent->name : 'Other',
                'type' => $parent ? $parent->type : $children->first()->type,
                'options' => $children->map(function ($attr) {
                    return [
                        'value' => (string) $attr->id,
                        'label' => $attr->name,
                        'price' => $attr->params['price'] ?? 0,
                        'color' => $attr->color,
                        'image' => $attr->image ? asset('storage/' . $attr->image) : null,
                    ];
                })->toArray(),
            ];
        })->toArray();

        return response()->json([
            'id' => $product->id,
            'name' => $product->name,
            'price' => $product->price,
            'originalPrice' => $product->saleprice,
            'rating' => $rating,
            'reviews' => $reviews,
            'rating_distribution' => $ratingDistribution,
            'inStock' => $product->totalview > 0,
            'images' => $images,
            'description' => $product->desc,
            'content' => $product->content,
            'features' => $features,
            'specifications' => $specifications,
            'attributes' => $groupedAttributes,
            'category_id' => $product->categories->first()?->id,
            'category_name' => $product->categories->first()?->name,
        ]);
    }
    
    public function getCategory(Request $request)
    {
        $langId = $request->query('lang_id', 1);

        $categories = Category::where('lang_id', $langId)
            ->where('status', 'active')
            ->orderBy('order', 'asc')
            ->get(['id', 'name']);

        if ($categories->isEmpty()) {
            return response()->json([
                'data' => [],
                'message' => 'Không tìm thấy danh mục nào.',
            ], 200);
        }

        return response()->json([
            'data' => $categories,
        ]);
    }

    public function getRelatedProducts($id, Request $request)
    {
        $langId = $request->query('lang_id', 1);
        $limit = $request->query('limit', 4);

        // Lấy sản phẩm hiện tại với categories
        $currentProduct = Product::with('categories')
            ->where('lang_id', $langId)
            ->where('status', 'active')
            ->findOrFail($id);

        // Lấy các category IDs của sản phẩm hiện tại
        $categoryIds = $currentProduct->categories->pluck('id')->toArray();

        if (empty($categoryIds)) {
            return response()->json(['data' => []]);
        }

        // Lấy sản phẩm liên quan cùng category, loại trừ sản phẩm hiện tại
        $relatedProducts = Product::with(['categories', 'subProducts'])
            ->where('lang_id', $langId)
            ->where('status', 'active')
            ->where('id', '!=', $id)
            ->whereHas('categories', function ($query) use ($categoryIds) {
                $query->whereIn('category_id', $categoryIds);
            })
            ->orderBy('totalview', 'desc')
            ->take($limit)
            ->get();

        // Nếu không đủ sản phẩm cùng category, lấy thêm sản phẩm mới nhất
        if ($relatedProducts->count() < $limit) {
            $remaining = $limit - $relatedProducts->count();
            $additionalProducts = Product::with(['categories', 'subProducts'])
                ->where('lang_id', $langId)
                ->where('status', 'active')
                ->where('id', '!=', $id)
                ->whereNotIn('id', $relatedProducts->pluck('id'))
                ->orderBy('created_at', 'desc')
                ->take($remaining)
                ->get();

            $relatedProducts = $relatedProducts->merge($additionalProducts);
        }

        $transformedProducts = $relatedProducts->map(function ($product) {
            return $this->transformProduct($product);
        });

        return response()->json([
            'data' => $transformedProducts,
            'total' => $relatedProducts->count(),
        ]);
    }
}
