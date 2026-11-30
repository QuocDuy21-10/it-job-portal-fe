import { putToStorage } from "./put-to-storage";

jest.mock("@/shared/config/env", () => ({
  env: { UPLOAD_ORIGIN: "https://bucket.acc.r2.cloudflarestorage.com" },
}));

const intent = {
  uploadId: "u",
  uploadUrl:
    "https://bucket.acc.r2.cloudflarestorage.com/tmp/avatar/u?X-Amz-Signature=x",
  headers: { "Content-Type": "image/png" },
  expiresInSeconds: 300,
};
const file = new File([new Uint8Array([1, 2, 3])], "me.png", {
  type: "image/png",
});

describe("putToStorage", () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue({ ok: true, status: 200 });
    global.fetch = fetchMock;
  });

  it("PUTs the file with only the signed headers and no cookies", async () => {
    await putToStorage(intent, file);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(intent.uploadUrl);
    expect(init).toMatchObject({
      method: "PUT",
      body: file,
      credentials: "omit",
    });
    expect(init.headers).toEqual({ "Content-Type": "image/png" });
  });

  it.each([
    "https://evil.example/x",
    "https://other.acc.r2.cloudflarestorage.com/x",
  ])("refuses to send the file to %s", async (uploadUrl) => {
    await expect(putToStorage({ ...intent, uploadUrl }, file)).rejects.toThrow(
      "upload host"
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("throws on a failed PUT", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 403 });
    await expect(putToStorage(intent, file)).rejects.toThrow("403");
  });
});
