export default function DashboardPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">داشبورد</h1>
        <p className="mt-1 text-sm text-gray-600">خوش آمدید! اینجا خلاصه‌ای از فعالیت‌ها و اطلاعات شما نمایش داده می‌شود.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border p-5 bg-white">
          <div className="text-sm text-gray-600">خانواده</div>
          <div className="mt-2 text-2xl font-semibold">—</div>
          <div className="mt-1 text-xs text-gray-500">اعضای خانواده شما</div>
        </div>
        <div className="rounded-xl border p-5 bg-white">
          <div className="text-sm text-gray-600">درخواست‌ها</div>
          <div className="mt-2 text-2xl font-semibold">—</div>
          <div className="mt-1 text-xs text-gray-500">درخواست‌های در انتظار</div>
        </div>
        <div className="rounded-xl border p-5 bg-white">
          <div className="text-sm text-gray-600">اعلان‌ها</div>
          <div className="mt-2 text-2xl font-semibold">—</div>
          <div className="mt-1 text-xs text-gray-500">اعلان‌های اخیر</div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border p-5 bg-white lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">فعالیت‌های اخیر</h2>
            <button className="text-sm text-indigo-600 hover:text-indigo-700">مشاهده همه</button>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="rounded-md border p-3">— موردی برای نمایش وجود ندارد.</li>
          </ul>
        </div>
        <div className="rounded-xl border p-5 bg-white">
          <h2 className="text-lg font-semibold">میانبرها</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <a href="/dashboard/profile" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">پروفایل</a>
            <a href="/dashboard/family" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">خانواده</a>
            <a href="/dashboard/requests" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">درخواست‌ها</a>
            <a href="/dashboard/settings" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">تنظیمات</a>
          </div>
        </div>
      </div>
    </div>
  );
}


