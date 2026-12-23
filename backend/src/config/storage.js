"use strict";

const crypto = require("crypto");
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { env } = require("./env");

const ALLOWED_RESUMES = {
  pdf: {
    mime: "application/pdf",
    verifyMagic: (buf) => buf.length >= 4 && buf.subarray(0, 4).toString("ascii") === "%PDF",
  },
  docx: {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    verifyMagic: (buf) =>
      buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04,
  },
};

function createS3Client() {
  const cfg = { region: env.STORAGE_REGION };
  if (env.STORAGE_ENDPOINT) {
    cfg.endpoint = env.STORAGE_ENDPOINT;
    cfg.forcePathStyle = env.STORAGE_FORCE_PATH_STYLE;
  }
  if (env.STORAGE_ACCESS_KEY && env.STORAGE_SECRET_KEY) {
    cfg.credentials = {
      accessKeyId: env.STORAGE_ACCESS_KEY,
      secretAccessKey: env.STORAGE_SECRET_KEY,
    };
  }
  return new S3Client(cfg);
}

const s3Client = createS3Client();

function sanitizeDisplayFilename(raw) {
  const base = String(raw || "resume.pdf").replace(/[/\\]/g, "_").replace(/[^\w.\- ()]/g, "_");
  return base.slice(0, 140) || "resume.pdf";
}

function validateResumeFile(file) {
  if (!file || !file.buffer || file.size === 0) {
    return { ok: false, status: 400, code: "EMPTY_FILE", message: "Please attach a non-empty PDF or DOCX file." };
  }
  if (file.size > env.MAX_RESUME_SIZE_BYTES) {
    return {
      ok: false,
      status: 413,
      code: "FILE_TOO_LARGE",
      message: `Resume exceeds the maximum allowed size (${Math.round(env.MAX_RESUME_SIZE_BYTES / 1048576)} MB).`,
    };
  }
  const match = String(file.originalname || "").toLowerCase().match(/\.(pdf|docx)$/);
  if (!match) {
    return { ok: false, status: 415, code: "UNSUPPORTED_FILE_TYPE", message: "Only PDF and DOCX files are accepted." };
  }
  const spec = ALLOWED_RESUMES[match[1]];
  if (file.mimetype !== spec.mime || !spec.verifyMagic(file.buffer)) {
    return {
      ok: false,
      status: 415,
      code: "UNSUPPORTED_FILE_TYPE",
      message: "File content does not match a valid PDF or DOCX document.",
    };
  }
  const now = new Date();
  const ym = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const key = `resumes/${ym}/${crypto.randomUUID()}.${match[1]}`;
  return {
    ok: true,
    storageKey: key,
    mimeType: spec.mime,
    displayName: sanitizeDisplayFilename(file.originalname),
  };
}

async function uploadPrivateResume(storageKey, buffer, mimeType) {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: env.STORAGE_BUCKET,
      Key: storageKey,
      Body: buffer,
      ContentType: mimeType,
      ServerSideEncryption: "AES256",
    })
  );
}

async function createSignedResumeDownloadUrl(storageKey, downloadFilename) {
  const safeName = sanitizeDisplayFilename(downloadFilename).replace(/"/g, "");
  const command = new GetObjectCommand({
    Bucket: env.STORAGE_BUCKET,
    Key: storageKey,
    ResponseContentDisposition: `attachment; filename="${safeName}"`,
  });
  const url = await getSignedUrl(s3Client, command, { expiresIn: env.SIGNED_URL_TTL_SECONDS });
  return { url, expiresIn: env.SIGNED_URL_TTL_SECONDS };
}

async function deletePrivateObject(storageKey) {
  await s3Client.send(new DeleteObjectCommand({ Bucket: env.STORAGE_BUCKET, Key: storageKey }));
}

module.exports = {
  validateResumeFile,
  uploadPrivateResume,
  createSignedResumeDownloadUrl,
  deletePrivateObject,
};
