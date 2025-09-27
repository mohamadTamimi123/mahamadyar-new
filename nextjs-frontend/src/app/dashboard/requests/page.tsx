export default function RequestsPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">درخواست‌ها</h1>
        <p className="mt-1 text-sm text-gray-600">مدیریت درخواست‌های شما و وضعیت آن‌ها</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="rounded-xl border p-6 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">درخواست‌های من</h2>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
              درخواست جدید
            </button>
          </div>
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📋</div>
            <p>هنوز درخواستی ثبت نشده است</p>
          </div>
        </div>

        <div className="rounded-xl border p-6 bg-white">
          <h2 className="text-lg font-semibold mb-4">درخواست‌های دریافتی</h2>
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📨</div>
            <p>درخواست جدیدی دریافت نشده است</p>
          </div>
        </div>
      </div>
    </div>
  );
}
