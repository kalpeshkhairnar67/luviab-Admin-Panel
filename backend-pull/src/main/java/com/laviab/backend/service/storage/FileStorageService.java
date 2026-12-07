package com.laviab.backend.service.storage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;
import java.util.stream.Stream;

/** Stores uploaded business documents on disk, outside any publicly served folder. */
@Service
public class FileStorageService {

    private final Path root;

    public FileStorageService(@Value("${app.uploads.dir:uploads}") String dir) {
        this.root = Paths.get(dir).toAbsolutePath().normalize();
    }

    /** Saves the bytes and returns the path relative to the upload root. */
    public String store(Long applicationId, byte[] data, String extension) {
        try {
            Path folder = root.resolve("business").resolve(String.valueOf(applicationId)).normalize();
            Files.createDirectories(folder);
            String name = UUID.randomUUID() + "." + extension;
            Files.write(folder.resolve(name), data);
            return "business/" + applicationId + "/" + name;
        } catch (IOException e) {
            throw new UncheckedIOException("Could not save the uploaded file", e);
        }
    }

    public Path resolve(String relativePath) {
        Path p = root.resolve(relativePath).normalize();
        if (!p.startsWith(root)) {
            throw new IllegalArgumentException("Invalid file path");
        }
        return p;
    }

    public void delete(String relativePath) {
        try {
            Files.deleteIfExists(resolve(relativePath));
        } catch (IOException ignored) {
            // best effort
        }
    }

    public void deleteFolder(Long applicationId) {
        Path folder = root.resolve("business").resolve(String.valueOf(applicationId)).normalize();
        if (!folder.startsWith(root) || !Files.exists(folder)) {
            return;
        }
        try (Stream<Path> files = Files.walk(folder)) {
            files.sorted((a, b) -> b.compareTo(a)).forEach(p -> {
                try {
                    Files.deleteIfExists(p);
                } catch (IOException ignored) {
                    // best effort
                }
            });
        } catch (IOException ignored) {
            // best effort
        }
    }
}
