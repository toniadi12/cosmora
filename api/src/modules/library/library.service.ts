import { libraryRepository } from "./library.repository.js";
import type { AuthUser } from "@/lib/jwt.js";
import { requireCompanyId } from "@/lib/tenant.js";
import { BadRequestError } from "@/lib/errors.js";
import { libraryTypeOf } from "@/lib/upload.js";

const TYPE_COLOR = { video: "#2D3630", pdf: "#4a5e52", slide: "#3d4e44", image: "#576660" } as const;

export const libraryService = {
  async list(user: AuthUser) {
    const companyId = requireCompanyId(user);
    const items = await libraryRepository.findManyByCompany(companyId);
    // BigInt tidak bisa di-serialize JSON — konversi ke number
    return items.map((i) => ({ ...i, sizeBytes: Number(i.sizeBytes) }));
  },

  /* Simpan file yang di-upload sebagai aset library tenant */
  async createFromUpload(user: AuthUser, file?: Express.Multer.File) {
    const companyId = requireCompanyId(user);
    if (!file) throw new BadRequestError("File wajib dilampirkan (field 'file')");

    const type = libraryTypeOf(file.mimetype);
    const item = await libraryRepository.create({
      name: file.originalname,
      type,
      sizeBytes: BigInt(file.size),
      color: TYPE_COLOR[type],
      url: `/uploads/${file.filename}`,
      companyId,
    });
    return { ...item, sizeBytes: Number(item.sizeBytes) };
  },
};
