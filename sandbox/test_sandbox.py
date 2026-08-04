import os
import subprocess
import sys
import tempfile

SANDBOX_FLAGS = [
    "--network", "none",
    "--pids-limit", "128",
    "--read-only",
    "--tmpfs", "/tmp:size=64m",
    "--memory", "256m",
    "--cpus", "0.5",
]


def run_case(image, run_cmd, stdin_data="", wall_timeout=15, main_filename="main.py", src_file="__tmp_main.py"):
    with tempfile.TemporaryDirectory() as d:
        src_path = os.path.join(d, main_filename)
        os.rename(src_file, src_path)
        cmd = ["docker", "run", "--rm", *SANDBOX_FLAGS, "-i", "-v", f"{d}:/sandbox:ro", image, *run_cmd]
        proc = subprocess.run(
            cmd,
            input=stdin_data.encode(),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=wall_timeout,
        )
    return proc


def check(name, ok, detail=""):
    status = "PASS" if ok else "FAIL"
    print(f"[{status}] {name} {detail}")
    if not ok:
        return False
    return True


results = []


def test_python_hello():
    src = "print('hello from python')"
    with open("__tmp_main.py", "w") as f:
        f.write(src)
    proc = run_case("kgmp/sandbox-python:1.0", ["python3", "/sandbox/main.py"])
    ok = proc.returncode == 0 and proc.stdout.decode().strip() == "hello from python"
    return check("python hello world", ok, f"rc={proc.returncode} out={proc.stdout.decode().strip()!r}")


def test_node_hello():
    src = "console.log('hello from node');"
    with open("__tmp_main.js", "w") as f:
        f.write(src)
    proc = run_case("kgmp/sandbox-node:1.0", ["node", "/sandbox/main.js"], main_filename="main.js", src_file="__tmp_main.js")
    ok = proc.returncode == 0 and proc.stdout.decode().strip() == "hello from node"
    return check("node hello world", ok, f"rc={proc.returncode} out={proc.stdout.decode().strip()!r}")


def test_python_stdin():
    src = "a, b = map(int, input().split()); print(a + b)"
    with open("__tmp_main.py", "w") as f:
        f.write(src)
    proc = run_case("kgmp/sandbox-python:1.0", ["python3", "/sandbox/main.py"], stdin_data="40 2\n")
    ok = proc.returncode == 0 and proc.stdout.decode().strip() == "42"
    return check("python reads stdin", ok, f"out={proc.stdout.decode().strip()!r}")


def test_network_blocked():
    src = (
        "import urllib.request\n"
        "try:\n"
        "    urllib.request.urlopen('http://example.com', timeout=3)\n"
        "    print('NETWORK_OK')\n"
        "except Exception:\n"
        "    print('NETWORK_BLOCKED')\n"
    )
    with open("__tmp_main.py", "w") as f:
        f.write(src)
    proc = run_case("kgmp/sandbox-python:1.0", ["python3", "/sandbox/main.py"])
    out = proc.stdout.decode().strip()
    ok = "NETWORK_BLOCKED" in out
    return check("network is blocked", ok, f"out={out!r} rc={proc.returncode}")


def test_infinite_loop_timed_out():
    src = "while True: pass"
    with open("__tmp_main.py", "w") as f:
        f.write(src)
    proc = run_case("kgmp/sandbox-python:1.0", ["timeout", "3", "python3", "/sandbox/main.py"])
    ok = proc.returncode == 124
    return check("infinite loop killed by timeout (rc=124)", ok, f"rc={proc.returncode}")


def test_memory_bomb_contained():
    src = "x = [0] * (10 ** 9)"
    with open("__tmp_main.py", "w") as f:
        f.write(src)
    proc = run_case("kgmp/sandbox-python:1.0", ["python3", "/sandbox/main.py"])
    ok = proc.returncode in (137, 139, 1)
    return check("memory bomb contained (OOM-killed, host safe)", ok, f"rc={proc.returncode}")


def test_fs_read_only():
    src = "open('/sandbox/write_test.txt', 'w').write('x')"
    with open("__tmp_main.py", "w") as f:
        f.write(src)
    proc = run_case("kgmp/sandbox-python:1.0", ["python3", "/sandbox/main.py"])
    ok = proc.returncode != 0
    return check("read-only filesystem enforced", ok, f"rc={proc.returncode}")


if __name__ == "__main__":
    tests = [
        test_python_hello,
        test_node_hello,
        test_python_stdin,
        test_network_blocked,
        test_infinite_loop_timed_out,
        test_memory_bomb_contained,
        test_fs_read_only,
    ]
    for t in tests:
        try:
            results.append(t())
        except subprocess.TimeoutExpired:
            check(t.__name__ + " (wall timeout)", False)
        except Exception as exc:
            check(t.__name__, False, f"exc={exc!r}")

    passed = sum(1 for r in results if r)
    print(f"\n{passed}/{len(tests)} sandbox checks passed")
    sys.exit(0 if passed == len(tests) else 1)
