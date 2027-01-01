# Your first Superdeep program

Superdeep programs are text files with the `.sd` extension. The compiler is called `deep`. The longer name `superdeep` runs the same commands.

## Choose how to start

On an Apple Silicon Mac, follow the [installation steps](https://superdeep-lang.org/start/#install). Use a new folder for this lesson. If you do not have a supported Mac, try [Orbit Shift in your browser](https://superdeep-lang.org/build/#game) or [experiment with the quota function](https://superdeep-lang.org/tools/). For an existing Linux x86-64 source build, follow the [experimental workspace checks](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment).

Open a terminal and check the compiler.

```sh
deep --version
deep doctor --json
mkdir hello-superdeep
cd hello-superdeep
```

The first command should print `deep 0.1.0-alpha.1`. The second checks the native toolchain. If either fails, review the [installation requirements](https://superdeep-lang.org/docs/install/) before proceeding.

## Write the program

Save this code in a file named `hello.sd`. Use a plain text editor.

```sd
fn main() {
    let name = "Superdeep"
    println("Hello, " + name + "!")
}
```

The compiler starts the program at `main`. The braces enclose its instructions. The `let` binding gives a name to a value. Here, `+` joins strings and `println` writes the result followed by a newline.

## Check and run

```sh
deep check hello.sd
deep run hello.sd
```

A successful check exits quietly. Running the program prints the following line.

```text
Hello, Superdeep!
```

## Make a change

Replace `"Superdeep"` with your own name. Save the file and run `deep run hello.sd` again. Try changing `name` to `naem` only inside `println`. Read the compiler’s location, correct the spelling and run the check again.

## Build an executable

```sh
deep build hello.sd --release -o hello
./hello
```

The executable now runs directly. Continue with [values, functions and loops](https://superdeep-lang.org/docs/values/).
