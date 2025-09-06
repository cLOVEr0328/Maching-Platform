import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../../../components/molecules/modal/ConfirmModal";
import { Edit, Trash2 } from "lucide-react";
import Layout from "../../../components/layout/Layout";
import Card from "../../../components/atoms/Card";
import Button from "../../../components/atoms/Button";

type ServiceLite = {
  _id?: string;
  title?: string;
  subTitle?: string;
  description?: string;
  status?: string;
  price?: number;
  deliveryTime?: number;
  images?: string[];
  category?: string;
  createdAt?: string;
};

const InactiveServices = () => {
  const [services, setServices] = useState<ServiceLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        const token = localStorage.getItem("token") || "";
        const res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/api/services/user`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const allUnknown = res.data?.data as unknown;
        const all: ServiceLite[] = Array.isArray(allUnknown)
          ? (allUnknown as ServiceLite[])
          : [];
        const filtered = all.filter((s) => (s?.status ?? "") !== "active");
        setServices(filtered);
      } catch (e: unknown) {
        let message = "取得に失敗しました";
        if (
          typeof e === "object" &&
          e &&
          "response" in (e as Record<string, unknown>)
        ) {
          const resp = (e as { response?: { data?: { message?: string } } })
            .response;
          if (resp?.data?.message) message = resp.data.message;
        }
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <Layout>
      <ConfirmModal
        isOpen={confirmOpen}
        title="削除の確認"
        message="このサービスを本当に削除しますか？この操作は取り消せません。"
        confirmText="削除"
        cancelText="キャンセル"
        onConfirm={async () => {
          if (!pendingDeleteId) return;
          try {
            const token = localStorage.getItem("token") || "";
            await axios.delete(
              `${
                import.meta.env.VITE_API_BASE_URL
              }/api/services/${pendingDeleteId}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            setServices((prev) =>
              prev.filter((x) => x._id !== pendingDeleteId)
            );
          } catch {
            // Optionally show toast
          } finally {
            setConfirmOpen(false);
            setPendingDeleteId(null);
          }
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingDeleteId(null);
        }}
      />
      <div className="max-w-[1200px] mx-auto space-y-6 p-4">
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/view-services")}
          >
            戻る
          </Button>
        </div>
        <div className="bg-gradient-to-r from-gray-700 via-gray-600 to-gray-500 text-white p-6 shadow">
          <h1 className="text-2xl font-bold">非アクティブなサービス</h1>
          <p className="text-white/90 text-sm mt-1">
            ステータスが「inactive」または「draft」のサービス一覧
          </p>
        </div>

        {loading && <p className="text-gray-600">読み込み中...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && services.length === 0 && (
          <Card className="p-6">
            <p className="text-gray-700">該当するサービスはありません。</p>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((s) => (
            <Card key={s._id} className="p-5 space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {s.title}
                  </h2>
                  <p className="text-sm text-gray-600">
                    カテゴリ: {s.category || "-"}
                  </p>
                  <p className="text-xs text-gray-500">
                    下書き日:{" "}
                    {s.createdAt
                      ? new Date(s.createdAt).toLocaleDateString("ja-JP")
                      : "-"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 border border-gray-200 mr-2">
                    {s.status}
                  </span>
                  <button
                    className="inline-flex items-center justify-center w-8 h-8 rounded border border-gray-200 hover:bg-gray-50 text-gray-700"
                    title="編集"
                    onClick={() =>
                      navigate(`/create-service?serviceId=${s._id}`)
                    }
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    className="inline-flex items-center justify-center w-8 h-8 rounded border border-red-200 hover:bg-red-50 text-red-600"
                    title="削除"
                    onClick={() => {
                      setPendingDeleteId(s._id || null);
                      setConfirmOpen(true);
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="text-sm text-gray-700 line-clamp-2">
                {s.description}
              </div>
              <div className="text-sm text-gray-800">
                ¥{Number(s.price || 0).toLocaleString()} / {s.deliveryTime}日
              </div>
              <div className="flex flex-wrap gap-2">
                {(s.images || []).slice(0, 3).map((img, i) => (
                  <img
                    key={i}
                    src={`${import.meta.env.VITE_API_BASE_URL}${img}`}
                    alt={s.title}
                    className="w-16 h-16 object-cover border"
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default InactiveServices;
