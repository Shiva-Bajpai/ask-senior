import { siCplusplus, siJavascript, siPython } from "simple-icons";

export type LangId = "cpp" | "java" | "python" | "javascript";

export type TestCase = { name: string; input: string; expected: string };

export type Template = { id: string; name: string; hint: string; code: string; cases: TestCase[] };

export type Lang = { id: LangId; label: string; file: string; version: string; brand: string; ink: string; glyph: string; templates: Template[] };

export const LANGS: Lang[] = [
  {
    id: "cpp",
    label: "C++",
    file: "main.cpp",
    version: "C++17 · GCC 13",
    brand: "#00599C",
    ink: "#ffffff",
    glyph: siCplusplus.path,
    templates: [
      {
        id: "hello",
        name: "Hello, world",
        hint: "The smallest program",
        cases: [{ name: "Greeting", input: "", expected: "Hello, Ask Senior!" }],
        code: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, Ask Senior!" << endl;
    return 0;
}
`,
      },
      {
        id: "fastio",
        name: "Fast input and output",
        hint: "Contest-style template",
        cases: [
          { name: "Mixed numbers", input: "5\n3 1 4 1 5\n", expected: "1 1 3 4 5" },
          { name: "Reverse order", input: "3\n9 8 7\n", expected: "7 8 9" },
          { name: "Single value", input: "1\n42\n", expected: "42" },
        ],
        code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<int> a(n);
    for (auto &x : a) cin >> x;

    sort(a.begin(), a.end());
    for (int x : a) cout << x << ' ';
    cout << '\\n';
    return 0;
}
`,
      },
      {
        id: "bsearch",
        name: "Binary search",
        hint: "Lower bound on a sorted array",
        cases: [
          { name: "Target present", input: "6\n1 3 5 7 9 11\n7\n", expected: "3" },
          { name: "Target missing", input: "6\n1 3 5 7 9 11\n4\n", expected: "2" },
          { name: "Beyond the end", input: "6\n1 3 5 7 9 11\n12\n", expected: "6" },
        ],
        code: `#include <bits/stdc++.h>
using namespace std;

// First index with a[i] >= target, or n if none.
int lowerBound(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int main() {
    int n, target;
    cin >> n;
    vector<int> a(n);
    for (auto &x : a) cin >> x;
    cin >> target;
    cout << lowerBound(a, target) << endl;
    return 0;
}
`,
      },
    ],
  },
  {
    id: "java",
    label: "Java",
    file: "Main.java",
    version: "OpenJDK 21",
    brand: "#ffffff",
    ink: "#5382A1",
    glyph: "",
    templates: [
      {
        id: "hello",
        name: "Hello, world",
        hint: "The smallest program",
        cases: [{ name: "Greeting", input: "", expected: "Hello, Ask Senior!" }],
        code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Ask Senior!");
    }
}
`,
      },
      {
        id: "fastio",
        name: "Fast input and output",
        hint: "BufferedReader template",
        cases: [
          { name: "Mixed numbers", input: "5\n3 1 4 1 5\n", expected: "1 1 3 4 5" },
          { name: "Reverse order", input: "3\n9 8 7\n", expected: "7 8 9" },
          { name: "Single value", input: "1\n42\n", expected: "42" },
        ],
        code: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());

        Arrays.sort(a);
        StringBuilder sb = new StringBuilder();
        for (int x : a) sb.append(x).append(' ');
        System.out.println(sb.toString().trim());
    }
}
`,
      },
      {
        id: "bsearch",
        name: "Binary search",
        hint: "Lower bound on a sorted array",
        cases: [
          { name: "Target present", input: "6\n1 3 5 7 9 11\n7\n", expected: "3" },
          { name: "Target missing", input: "6\n1 3 5 7 9 11\n4\n", expected: "2" },
          { name: "Beyond the end", input: "6\n1 3 5 7 9 11\n12\n", expected: "6" },
        ],
        code: `import java.util.*;

public class Main {
    // First index with a[i] >= target, or a.length if none.
    static int lowerBound(int[] a, int target) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int target = sc.nextInt();
        System.out.println(lowerBound(a, target));
    }
}
`,
      },
    ],
  },
  {
    id: "python",
    label: "Python",
    file: "main.py",
    version: "Python 3.12",
    brand: "#3776AB",
    ink: "#ffffff",
    glyph: siPython.path,
    templates: [
      {
        id: "hello",
        name: "Hello, world",
        hint: "The smallest program",
        cases: [{ name: "Greeting", input: "", expected: "Hello, Ask Senior!" }],
        code: `print("Hello, Ask Senior!")
`,
      },
      {
        id: "fastio",
        name: "Fast input and output",
        hint: "sys.stdin template",
        cases: [
          { name: "Mixed numbers", input: "5\n3 1 4 1 5\n", expected: "1 1 3 4 5" },
          { name: "Reverse order", input: "3\n9 8 7\n", expected: "7 8 9" },
          { name: "Single value", input: "1\n42\n", expected: "42" },
        ],
        code: `import sys

def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    a = sorted(map(int, data[1:n + 1]))
    print(*a)

main()
`,
      },
      {
        id: "bsearch",
        name: "Binary search",
        hint: "Lower bound on a sorted list",
        cases: [
          { name: "Target present", input: "6\n1 3 5 7 9 11\n7\n", expected: "3" },
          { name: "Target missing", input: "6\n1 3 5 7 9 11\n4\n", expected: "2" },
          { name: "Beyond the end", input: "6\n1 3 5 7 9 11\n12\n", expected: "6" },
        ],
        code: `# First index with a[i] >= target, or len(a) if none.
def lower_bound(a, target):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo

import sys

data = sys.stdin.read().split()
n = int(data[0])
a = list(map(int, data[1:n + 1]))
target = int(data[n + 1])
print(lower_bound(a, target))
`,
      },
    ],
  },
  {
    id: "javascript",
    label: "JavaScript",
    file: "main.js",
    version: "Node.js 22",
    brand: "#F7DF1E",
    ink: "#0f172a",
    glyph: siJavascript.path,
    templates: [
      {
        id: "hello",
        name: "Hello, world",
        hint: "The smallest program",
        cases: [{ name: "Greeting", input: "", expected: "Hello, Ask Senior!" }],
        code: `console.log("Hello, Ask Senior!");
`,
      },
      {
        id: "fastio",
        name: "Fast input and output",
        hint: "readFileSync template",
        cases: [
          { name: "Mixed numbers", input: "5\n3 1 4 1 5\n", expected: "1 1 3 4 5" },
          { name: "Reverse order", input: "3\n9 8 7\n", expected: "7 8 9" },
          { name: "Single value", input: "1\n42\n", expected: "42" },
        ],
        code: `const data = require("fs").readFileSync(0, "utf8").split(/\\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, n + 1).sort((x, y) => x - y);
console.log(a.join(" "));
`,
      },
      {
        id: "bsearch",
        name: "Binary search",
        hint: "Lower bound on a sorted array",
        cases: [
          { name: "Target present", input: "6\n1 3 5 7 9 11\n7\n", expected: "3" },
          { name: "Target missing", input: "6\n1 3 5 7 9 11\n4\n", expected: "2" },
          { name: "Beyond the end", input: "6\n1 3 5 7 9 11\n12\n", expected: "6" },
        ],
        code: `// First index with a[i] >= target, or a.length if none.
function lowerBound(a, target) {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const data = require("fs").readFileSync(0, "utf8").split(/\\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, n + 1);
console.log(lowerBound(a, data[n + 1]));
`,
      },
    ],
  },
];

export const LANG_BY_ID = Object.fromEntries(LANGS.map((l) => [l.id, l])) as Record<LangId, Lang>;
