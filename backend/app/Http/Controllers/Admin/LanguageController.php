<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Language\StoreLanguageRequest;
use App\Http\Requests\Admin\Language\UpdateLanguageRequest;
use App\Http\Resources\Admin\Language\LanguageResource;
use App\Models\Language;
use App\Models\Log;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log as FacadesLog;
use Illuminate\Support\Facades\Storage;

class LanguageController extends Controller
{
    public function index(Request $request)
    {
        $query = Language::query();

        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('desc', 'like', '%' . $request->search . '%');
        }

        $sortBy = $request->get('sort_by', 'order');
        $sortDir = $request->get('sort_dir', 'asc');
        $query->orderBy($sortBy, $sortDir);

        $languages = $query->get();

        return response()->json([
            'success' => true,
            'message' => 'Lấy danh sách ngôn ngữ thành công',
            'data'    => LanguageResource::collection($languages)
        ]);
    }

    public function store(StoreLanguageRequest $request)
    {
        try {
            DB::beginTransaction();

            $data = $request->only(['name', 'desc', 'order', 'status']);

            if ($request->hasFile('image')) {
                $file = $request->file('image');
                $filename = time() . '_' . $file->getClientOriginalName();
                $path = $file->storeAs('languages', $filename, 'public');
                $data['image'] = '/storage/' . $path;
            }

            $language = Language::create($data);

            Log::add($request, 'Language Created', 'create', "Tạo ngôn ngữ: {$language->name}");
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Tạo ngôn ngữ thành công',
                'data'    => new LanguageResource($language)
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            FacadesLog::error('Language creation failed', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Tạo ngôn ngữ thất bại: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show(Language $language)
    {
        return response()->json([
            'success' => true,
            'data'    => new LanguageResource($language)
        ]);
    }

    public function update(UpdateLanguageRequest $request, Language $language)
    {
        try {
            DB::beginTransaction();

            $data = $request->only(['name', 'desc', 'order', 'status']);

            if ($request->hasFile('image')) {
                if ($language->image && Storage::disk('public')->exists(str_replace('/storage/', '', $language->image))) {
                    Storage::disk('public')->delete(str_replace('/storage/', '', $language->image));
                }
                $file = $request->file('image');
                $filename = time() . '_' . $file->getClientOriginalName();
                $path = $file->storeAs('languages', $filename, 'public');
                $data['image'] = '/storage/' . $path;
            }

            $language->update($data);

            Log::add($request, 'Language Updated', 'update', "Sửa ngôn ngữ: {$language->name}");
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Cập nhật ngôn ngữ thành công',
                'data'    => new LanguageResource($language)
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            FacadesLog::error('Language update failed', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Cập nhật ngôn ngữ thất bại: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy(Request $request, Language $language)
    {
        try {
            DB::beginTransaction();

            if ($language->image && Storage::disk('public')->exists(str_replace('/storage/', '', $language->image))) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $language->image));
            }

            $name = $language->name;
            $language->delete();

            Log::add($request, 'Language Deleted', 'delete', "Xóa ngôn ngữ: {$name}");
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Xóa ngôn ngữ thành công'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            FacadesLog::error('Language deletion failed', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Xóa ngôn ngữ thất bại: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroyMultiple(Request $request)
    {
        $request->validate([
            'ids'   => 'required|array|min:1',
            'ids.*' => 'exists:languages,id'
        ]);

        try {
            DB::beginTransaction();

            $languages = Language::whereIn('id', $request->ids)->get();

            foreach ($languages as $lang) {
                if ($lang->image && Storage::disk('public')->exists(str_replace('/storage/', '', $lang->image))) {
                    Storage::disk('public')->delete(str_replace('/storage/', '', $lang->image));
                }
                $lang->delete();
                Log::add($request, 'Language Deleted', 'delete', "Xóa ngôn ngữ: {$lang->name}");
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Xóa nhiều ngôn ngữ thành công',
                'delete_ids' => $request->ids
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            FacadesLog::error('Multiple language deletion failed', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Xóa nhiều ngôn ngữ thất bại: ' . $e->getMessage()
            ], 500);
        }
    }
}